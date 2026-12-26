param([ValidateSet('docker-desktop','minikube')][string]$Context='docker-desktop')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$evidence=Join-Path (Split-Path $root) 'verification'
$outLog=Join-Path $evidence 'port-forward.log'
$errLog=Join-Path $evidence 'port-forward-error.log'
$testLog=Join-Path $evidence 'kubernetes-host-integration.log'
$oldServerHost=$env:SERVER_HOST
$oldServerPort=$env:SERVER_PORT
$forward=$null
try {
    $forward=Start-Process -FilePath (Get-Command kubectl).Source -ArgumentList @('--context',$Context,'-n','lab9','port-forward','service/riot-server','15000:5000','--address','127.0.0.1') -WindowStyle Hidden -PassThru -RedirectStandardOutput $outLog -RedirectStandardError $errLog
    $ready=$false
    for ($attempt=0; $attempt -lt 60; $attempt++) {
        if ($forward.HasExited) { throw "port-forward stopped; see $errLog" }
        $client=[System.Net.Sockets.TcpClient]::new()
        try { $client.Connect('127.0.0.1',15000); $ready=$true; break }
        catch { Start-Sleep -Milliseconds 500 }
        finally { $client.Dispose() }
    }
    if (-not $ready) { throw 'Local forwarding port did not become ready' }
    $env:SERVER_HOST='127.0.0.1'
    $env:SERVER_PORT='15000'
    & dotnet run --project (Join-Path $root 'Tests') --no-build -- integration 2>&1 | Tee-Object -FilePath $testLog
    if ($LASTEXITCODE -ne 0) { throw 'Host integration checks failed' }
}
finally {
    if ($null -ne $forward -and -not $forward.HasExited) { Stop-Process -Id $forward.Id -ErrorAction SilentlyContinue }
    $env:SERVER_HOST=$oldServerHost
    $env:SERVER_PORT=$oldServerPort
}
