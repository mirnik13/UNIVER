param(
    [ValidateSet('docker-desktop','minikube')][string]$Context = 'docker-desktop',
    [SecureString]$SqlPassword
)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
function K { & kubectl --context $Context -n lab10 @args; if ($LASTEXITCODE -ne 0) { throw "kubectl failed: $args" } }
K cluster-info --request-timeout=10s
K get nodes
& docker build -t riot-server:lab10-bootstrap .
if ($LASTEXITCODE -ne 0) { throw 'Docker build failed' }
& docker build -f Dockerfile.tests -t riot-tests:lab10-bootstrap .
if ($LASTEXITCODE -ne 0) { throw 'Test image build failed' }
if ($Context -eq 'minikube') {
    & minikube image load riot-server:lab10-bootstrap
    if ($LASTEXITCODE -ne 0) { throw 'minikube image load failed' }
    & minikube image load riot-tests:lab10-bootstrap
    if ($LASTEXITCODE -ne 0) { throw 'minikube test image load failed' }
}
K apply -f k8s/namespace.yaml
if (K get secret rental-db-secret --ignore-not-found -o name) {
    Write-Host 'Existing SQL Secret reused; database password is unchanged.'
}
else {
# Pass JSON on stdin: the password is not written into a manifest or CLI arguments.
$secure = $SqlPassword
if ($null -eq $secure) { $secure = Read-Host 'SQL SA password (12+ characters, upper/lower/digit/symbol)' -AsSecureString }
$credential = [PSCredential]::new('sa', $secure)
$password = $credential.GetNetworkCredential().Password
$quotedPassword = $password.Replace('"', '""')
$secret = @{
    apiVersion='v1'; kind='Secret'; type='Opaque'
    metadata=@{name='rental-db-secret'; namespace='lab10'}
    stringData=@{
        password=$password
        connection=('Server=rental-db,1433;User ID=sa;Password="' + $quotedPassword + '";TrustServerCertificate=True;Connect Timeout=3')
    }
}
$secret | ConvertTo-Json -Depth 6 -Compress | & kubectl --context $Context apply -f -
if ($LASTEXITCODE -ne 0) { throw 'Secret creation failed' }
$password = $quotedPassword = $secret = $credential = $null
}
K apply -f k8s/configmap.yaml
K apply -f k8s/database.yaml
K rollout status statefulset/rental-db --timeout=300s
K apply -f k8s/deployment.yaml
K apply -f k8s/service.yaml
K rollout status deployment/riot-server --timeout=300s
K get 'pods,deployments,services,pvc'
Write-Host "Next: kubectl --context $Context -n lab10 port-forward service/riot-server 16000:5000"

