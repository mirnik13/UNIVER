param([ValidateSet('docker-desktop','minikube')][string]$Context = 'docker-desktop')
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$evidence = Join-Path (Split-Path (Get-Location).Path) 'verification'
New-Item -ItemType Directory -Force $evidence | Out-Null
Start-Transcript -Path (Join-Path $evidence 'kubernetes-experiments.log') -Force
$nativeLog = Join-Path $evidence 'kubernetes-native.log'
Set-Content -Path $nativeLog -Value 'Kubernetes experiments started' -Encoding utf8
$results = [System.Collections.Generic.List[object]]::new()
function K {
    $output = & kubectl --context $Context -n lab9 @args 2>&1
    $code = $LASTEXITCODE
    $output | Out-File -FilePath $nativeLog -Append -Encoding utf8
    $output
    if ($code -ne 0) { throw "kubectl failed: $args" }
}
function Snapshot([int]$Expected, [string]$Stage) {
    K rollout status deployment/riot-server --timeout=180s
    for ($attempt = 0; $attempt -lt 90; $attempt++) {
        $d = (K get deployment riot-server -o json) | ConvertFrom-Json
        if ($d.status.readyReplicas -eq $Expected -and $d.status.replicas -eq $Expected -and $d.status.updatedReplicas -eq $Expected) { break }
        Start-Sleep -Seconds 2
    }
    if ($d.status.readyReplicas -ne $Expected -or $d.status.replicas -ne $Expected -or $d.status.updatedReplicas -ne $Expected) { throw "Expected $Expected ready Pods" }
    $results.Add(@{ stage=$Stage; expected=$Expected; ready=$d.status.readyReplicas; result='PASS' })
    K get pods -l app=riot-server -o wide
}
function Smoke {
    # In-cluster Job connects to the ClusterIP Service, so actual Service routing is exercised.
    K delete job riot-smoke --ignore-not-found
    K apply -f k8s/smoke-job.yaml
    try { K wait --for=condition=complete job/riot-smoke --timeout=180s }
    finally { K logs job/riot-smoke }
}
try {
    K cluster-info --request-timeout=10s
    K get nodes
    K scale deployment riot-server --replicas=1
    Snapshot 1 'Initial'
    Smoke
    K scale deployment riot-server --replicas=3
    Snapshot 3 'ScaleUp'
    Smoke
    K scale deployment riot-server --replicas=2
    Snapshot 2 'ScaleDown'
    K scale deployment riot-server --replicas=3
    Snapshot 3 'ScaleRestored'
    $before = @(((K get pods -l app=riot-server -o json) | ConvertFrom-Json).items | Where-Object { -not $_.metadata.deletionTimestamp })
    $victim = $before[0].metadata.name
    Write-Host "Deleting Pod: $victim; UID: $($before[0].metadata.uid)"
    K delete pod $victim --wait=false
    K get pods -l app=riot-server
    K wait --for=delete "pod/$victim" --timeout=90s
    Snapshot 3 'PodReplacement'
    $after = @(((K get pods -l app=riot-server -o json) | ConvertFrom-Json).items | Where-Object { -not $_.metadata.deletionTimestamp })
    if ($victim -in $after.metadata.name) { throw 'Deleted Pod still present' }
    if (-not ($after | Where-Object { $_.metadata.uid -notin $before.metadata.uid })) { throw 'No replacement UID' }
    $replacement = @($after | Where-Object { $_.metadata.uid -notin $before.metadata.uid })
    $results.Add(@{ stage='ReplacementUID'; deleted=$victim; deletedUID=$before[0].metadata.uid; newPod=$replacement[0].metadata.name; newUID=$replacement[0].metadata.uid; result='PASS' })
    Smoke
    K create configmap riot-config --from-literal=APP_MODE=kubernetes-updated --from-literal=SERVER_PORT=5000 --dry-run=client -o yaml |
        & kubectl --context $Context -n lab9 apply -f -
    if ($LASTEXITCODE -ne 0) { throw 'ConfigMap update failed' }
    K rollout restart deployment/riot-server
    Snapshot 3 'ConfigMapUpdated'
    $configuredPods = @(((K get pods -l app=riot-server -o json) | ConvertFrom-Json).items | Where-Object { -not $_.metadata.deletionTimestamp })
    foreach ($configuredPod in $configuredPods) {
        $configLogs = K logs $configuredPod.metadata.name --tail=200
        $configLogs | Write-Host
        if (($configLogs -join "`n") -notmatch 'Application mode: kubernetes-updated') { throw "Updated mode not observed in $($configuredPod.metadata.name)" }
        $results.Add(@{ stage='APP_MODE'; pod=$configuredPod.metadata.name; mode='kubernetes-updated'; result='PASS' })
    }
    try {
        K set image deployment/riot-server server=riot-server:missing-lab9
        $bad = $null
        for ($i=0; $i -lt 45; $i++) {
            $pods = ((K get pods -l app=riot-server -o json) | ConvertFrom-Json).items
            $bad = $pods | Where-Object { $_.spec.containers[0].image -eq 'riot-server:missing-lab9' }
            if ($bad -and ($bad.status.containerStatuses.state.waiting.reason -match 'ImagePullBackOff|ErrImagePull')) { break }
            Start-Sleep -Seconds 2
        }
        if (-not $bad) { throw 'No faulty Pod observed' }
        K describe pod $bad[0].metadata.name
        K get events --sort-by=.metadata.creationTimestamp
        if (-not ($bad.status.containerStatuses.state.waiting.reason -match 'ImagePullBackOff|ErrImagePull')) { throw 'Image pull failure not observed' }
        $results.Add(@{ stage='BadImage'; pod=$bad[0].metadata.name; reason=$bad[0].status.containerStatuses[0].state.waiting.reason; result='PASS' })
    }
    finally {
        K set image deployment/riot-server server=riot-server:lab9
        Snapshot 3 'ImageRestored'
    }
    Smoke
    K get service riot-server -o yaml
    K get endpointslices -l kubernetes.io/service-name=riot-server
    K logs -l app=riot-server --prefix --tail=100
}
finally {
    try {
        K apply -f k8s/configmap.yaml
        K rollout restart deployment/riot-server
        Snapshot 3 'ConfigMapRestored'
    }
    finally {
        $results | ConvertTo-Json -Depth 6 | Set-Content -Path (Join-Path $evidence 'kubernetes-results.json') -Encoding utf8
        Stop-Transcript
    }
}
