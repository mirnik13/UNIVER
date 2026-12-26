param([Parameter(Mandatory=$true)][ValidateSet('Checkout','Restore','Build','Test','Package','Deploy')][string]$Stage)
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
$root=(Get-Location).Path
$artifacts=Join-Path $root 'artifacts'
New-Item -ItemType Directory -Force $artifacts | Out-Null
function Run([string]$File,[string[]]$Arguments) {
    & $File @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$File failed with exit code $LASTEXITCODE" }
}
function K([string[]]$Arguments) { Run 'kubectl' (@('--context','docker-desktop','-n','lab10')+$Arguments) }
function Free-Port {
    $listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
    $listener.Start()
    try { return $listener.LocalEndpoint.Port } finally { $listener.Stop() }
}
function Wait-Port([int]$Port,$Process) {
    for ($i=0;$i -lt 90;$i++) {
        if ($Process.HasExited) { throw 'Background process stopped; see artifacts' }
        $client=[Net.Sockets.TcpClient]::new()
        try { $client.Connect('127.0.0.1',$Port); return }
        catch { Start-Sleep -Seconds 1 }
        finally { $client.Dispose() }
    }
    throw 'Background service was not ready in 90 seconds'
}
function Forward([string]$Resource,[int]$LocalPort,[int]$RemotePort,[string]$Name) {
    $forward=Start-Process -FilePath (Get-Command kubectl).Source -ArgumentList @('--context','docker-desktop','-n','lab10','port-forward',$Resource,('{0}:{1}' -f $LocalPort,$RemotePort),'--address','127.0.0.1') -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $artifacts "$Name.log") -RedirectStandardError (Join-Path $artifacts "$Name-error.log")
    try { Wait-Port $LocalPort $forward; return $forward }
    catch { Stop-Process -Id $forward.Id -ErrorAction SilentlyContinue; throw }
}
function Tests([string]$Mode,[string]$Report) {
    Run 'dotnet' @('Tests/bin/Release/net8.0/Lab01.Tests.dll',$Mode,'--junit',('artifacts/'+$Report+'-tests.xml'))
}
$metadataPath=Join-Path $artifacts 'build.json'
if ($Stage -ne 'Checkout' -and (Test-Path $metadataPath)) { $metadata=Get-Content $metadataPath -Raw | ConvertFrom-Json }
switch ($Stage) {
    'Checkout' {
        $revision=(Run 'git' @('rev-parse','HEAD')).Trim()
        $version=[regex]::Match((Get-Content Server/BuildInfo.cs -Raw),'Version = "([^"]+)"').Groups[1].Value
        $number=if ($env:BUILD_NUMBER) {$env:BUILD_NUMBER} else {'local'}
        @{revision=$revision;version=$version;number=$number;image=('riot-server:lab10-b'+$number+'-'+$revision.Substring(0,8))} | ConvertTo-Json | Set-Content $metadataPath -Encoding utf8
        Run 'git' @('log','-1','--format=%H %s')
        Run 'dotnet' @('--version')
        Run 'docker' @('info','--format','Engine={{.ServerVersion}}')
        K @('get','deployments')
    }
    'Restore' { Run 'dotnet' @('restore','Lab01.slnx') }
    'Build' { Run 'dotnet' @('build','Lab01.slnx','-c','Release','--no-restore') }
    'Test' {
        # A failing unit test throws here, before starting the integration environment.
        Tests 'unit' 'unit'
        $forward=$null; $server=$null
        $saved=@{}
        foreach ($key in @('RENTAL_DB_CONNECTION','RENTAL_DB_PREFIX','SERVER_HOST','SERVER_PORT','APP_MODE','POD_NAME')) { $saved[$key]=[Environment]::GetEnvironmentVariable($key) }
        try {
            $dbPort=Free-Port
            $forward=Forward 'service/rental-db' $dbPort 1433 'test-db-forward'
            $secret=(K @('get','secret','rental-db-secret','-o','json')) | ConvertFrom-Json
            $password=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($secret.data.password))
            $quoted=$password.Replace('"','""')
            $env:RENTAL_DB_CONNECTION=('Server=127.0.0.1,'+$dbPort+';User ID=sa;Password="'+$quoted+'";TrustServerCertificate=True;Connect Timeout=3')
            $env:RENTAL_DB_PREFIX='Lab10CiB'+$metadata.number.Replace('local','0')
            $env:SERVER_HOST='127.0.0.1'
            $env:SERVER_PORT=[string](Free-Port)
            $env:APP_MODE='ci-test'
            $env:POD_NAME='ci-test-server'
            $password=$quoted=$secret=$null
            $server=Start-Process -FilePath (Get-Command dotnet).Source -ArgumentList @('Server/bin/Release/net8.0/Server.dll') -WorkingDirectory $root -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $artifacts 'test-server.log') -RedirectStandardError (Join-Path $artifacts 'test-server-error.log')
            Wait-Port ([int]$env:SERVER_PORT) $server
            Tests 'version' 'test-version'
            Tests 'integration' 'integration'
            Tests 'load' 'load'
        }
        finally {
            foreach ($process in @($server,$forward)) { if ($null -ne $process -and -not $process.HasExited) { Stop-Process -Id $process.Id -ErrorAction SilentlyContinue } }
            foreach ($key in $saved.Keys) { [Environment]::SetEnvironmentVariable($key,$saved[$key]) }
        }
    }
    'Package' {
        Run 'docker' @('build','--label',('org.opencontainers.image.revision='+$metadata.revision),'-t',$metadata.image,'.')
        $image=(Run 'docker' @('image','inspect',$metadata.image)) | ConvertFrom-Json
        if ($image[0].Config.Labels.'org.opencontainers.image.revision' -ne $metadata.revision) { throw 'Image revision label mismatch' }
        @{id=$image[0].Id;revision=$image[0].Config.Labels.'org.opencontainers.image.revision';tag=$metadata.image} | ConvertTo-Json | Set-Content (Join-Path $artifacts 'image.json') -Encoding utf8
    }
    'Deploy' {
        K @('set','image','deployment/riot-server',('server='+$metadata.image))
        K @('rollout','status','deployment/riot-server','--timeout=180s')
        $deployment=(K @('get','deployment','riot-server','-o','json')) | ConvertFrom-Json
        if ($deployment.spec.template.spec.containers[0].image -ne $metadata.image -or $deployment.status.readyReplicas -lt 1) { throw 'Deployment is not ready with the expected image' }
        K @('get','pods','-l','app=riot-server','-o','wide') | Set-Content (Join-Path $artifacts 'pods.txt')
        $forward=$null; $oldHost=$env:SERVER_HOST; $oldPort=$env:SERVER_PORT
        try {
            $port=Free-Port
            $forward=Forward 'service/riot-server' $port 5000 'service-forward'
            $env:SERVER_HOST='127.0.0.1'; $env:SERVER_PORT=[string]$port
            Tests 'version' 'deploy-version'
            Tests 'integration' 'deploy-integration'
            @{image=$metadata.image;revision=$metadata.revision;version=$metadata.version;ready=$deployment.status.readyReplicas;result='PASS'} | ConvertTo-Json | Set-Content (Join-Path $artifacts 'deployment.json') -Encoding utf8
        }
        finally {
            if ($null -ne $forward -and -not $forward.HasExited) { Stop-Process -Id $forward.Id -ErrorAction SilentlyContinue }
            $env:SERVER_HOST=$oldHost; $env:SERVER_PORT=$oldPort
        }
    }
}
