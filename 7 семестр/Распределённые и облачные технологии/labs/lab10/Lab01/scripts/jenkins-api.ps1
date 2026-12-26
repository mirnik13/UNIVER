param([ValidateSet('Build','Status','Collect')][string]$Action='Status',[int]$BuildNumber=0)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$parent=Split-Path $root
$login=Get-Content (Join-Path $parent '.local/jenkins-login.json') -Raw | ConvertFrom-Json
$headers=@{Authorization='Basic '+[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($login.user+':'+$login.password))}
$base='http://127.0.0.1:18080'
$job="$base/job/RIOT-CICD"
if ($Action -eq 'Build') {
    $number=(Invoke-RestMethod "$job/api/json?tree=nextBuildNumber" -Headers $headers).nextBuildNumber
    $crumb=Invoke-RestMethod "$base/crumbIssuer/api/json" -Headers $headers -SessionVariable session
    $headers[$crumb.crumbRequestField]=$crumb.crumb
    Invoke-WebRequest "$job/build" -Method Post -Headers $headers -WebSession $session -UseBasicParsing | Out-Null
    Write-Output "Build $number requested"
    exit 0
}
if ($BuildNumber -eq 0) { $BuildNumber=(Invoke-RestMethod "$job/api/json?tree=lastBuild[number]" -Headers $headers).lastBuild.number }
$run=Invoke-RestMethod "$job/$BuildNumber/api/json" -Headers $headers
$stages=Invoke-RestMethod "$job/$BuildNumber/wfapi/describe" -Headers $headers
if ($Action -eq 'Status') {
    @{number=$run.number;result=$run.result;building=$run.building;stages=@($stages.stages | Select-Object name,status)} | ConvertTo-Json -Depth 5
    exit 0
}
if ($run.building) { throw 'Build is still running' }
$out=Join-Path (Join-Path $parent 'verification') ('build-'+$BuildNumber)
New-Item -ItemType Directory -Force $out | Out-Null
$run | ConvertTo-Json -Depth 20 | Set-Content (Join-Path $out 'run.json') -Encoding utf8
$stages | ConvertTo-Json -Depth 20 | Set-Content (Join-Path $out 'stages.json') -Encoding utf8
(Invoke-WebRequest "$job/$BuildNumber/consoleText" -Headers $headers -UseBasicParsing).Content | Set-Content (Join-Path $out 'console.log') -Encoding utf8
Invoke-RestMethod "$job/$BuildNumber/testReport/api/json" -Headers $headers | ConvertTo-Json -Depth 15 | Set-Content (Join-Path $out 'tests.json') -Encoding utf8
foreach ($artifact in $run.artifacts) {
    Invoke-WebRequest "$job/$BuildNumber/artifact/$($artifact.relativePath)" -Headers $headers -OutFile (Join-Path $out $artifact.fileName) -UseBasicParsing
}
Write-Output "Build $BuildNumber collected: $($run.result)"
