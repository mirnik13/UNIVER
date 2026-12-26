param([switch]$Build)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$evidence = Join-Path (Split-Path (Get-Location).Path) 'verification'
New-Item -ItemType Directory -Force $evidence | Out-Null
$runLog = Join-Path $evidence 'docker-check-results.log'
Set-Content -Path $runLog -Value 'Docker verification started' -Encoding utf8
function D {
    $output = & docker @args 2>&1
    $code = $LASTEXITCODE
    $output | Out-File -FilePath $runLog -Append -Encoding utf8
    $output
    if ($code -ne 0) { throw "Docker command failed ($($args[0]))" }
}
if ($Build) {
    D build -t riot-server:lab9 .
    D build -f Dockerfile.tests -t riot-tests:lab9 .
}
$suffix = [Guid]::NewGuid().ToString('N').Substring(0,10)
$network = "lab9-check-$suffix"
$database = "$network-db"
$server = "$network-server"
$oldPassword = $env:MSSQL_SA_PASSWORD
$oldConnection = $env:RENTAL_DB_CONNECTION
$env:MSSQL_SA_PASSWORD = 'Lab9!' + [Guid]::NewGuid().ToString('N')
$env:RENTAL_DB_CONNECTION = "Server=rental-db,1433;User ID=sa;Password=$($env:MSSQL_SA_PASSWORD);TrustServerCertificate=True;Connect Timeout=3"
Start-Transcript -Path (Join-Path $evidence 'docker-verification.log') -Force
try {
    D network create $network
    D run -d --name $database --network $network --network-alias rental-db --env ACCEPT_EULA=Y --env MSSQL_PID=Developer --env MSSQL_SA_PASSWORD mcr.microsoft.com/mssql/server:2022-latest
    D run -d --name $server --network $network --network-alias server --env RENTAL_DB_CONNECTION --env APP_MODE=kubernetes --env POD_NAME=docker-check --env SERVER_PORT=5000 riot-server:lab9
    D run --rm --network $network --env SERVER_HOST=server --env SERVER_PORT=5000 riot-tests:lab9 integration
    # Keep the server running while the actual database is stopped.
    D stop $database
    D run --rm --network $network --env SERVER_HOST=server --env SERVER_PORT=5000 riot-tests:lab9 db-down
    D start $database
    # Integration runner waits for TCP, while SQL needs its own startup time.
    $ready = $false
    for ($attempt = 0; $attempt -lt 60; $attempt++) {
        $dbLogs = D logs $database 2>&1
        if (($dbLogs -join "`n") -match 'SQL Server is now ready for client connections') {
            # The log includes an earlier boot. Verify the restarted engine through sqlcmd.
            & docker exec $database /bin/bash -c 'SQLCMDPASSWORD="$MSSQL_SA_PASSWORD" /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -d RentalDb_Primary -Q "SELECT COUNT(*) FROM dbo.Cars" -b' *> $null
            if ($LASTEXITCODE -eq 0) { $ready = $true; break }
        }
        Start-Sleep -Seconds 2
    }
    if (-not $ready) { throw 'SQL Server did not recover' }
    D run --rm --network $network --env SERVER_HOST=server --env SERVER_PORT=5000 riot-tests:lab9 ready
    D run --rm --network $network --env SERVER_HOST=server --env SERVER_PORT=5000 riot-tests:lab9 integration
    $serverLogs = D logs $server 2>&1
    $serverLogs | Set-Content -Path (Join-Path $evidence 'docker-server.log') -Encoding utf8
    if (($serverLogs -join "`n") -notmatch 'Application mode: kubernetes; Instance: docker-check') { throw 'Configuration not observed in Linux container' }
    Write-Host 'PASS: Linux containers, domain operations, database outage and recovery, APP_MODE'
}
finally {
    & docker logs $server 2>&1 | Set-Content -Path (Join-Path $evidence 'docker-server.log') -Encoding utf8
    & docker logs $database 2>&1 | Set-Content -Path (Join-Path $evidence 'docker-database.log') -Encoding utf8
    & docker rm -f $server $database *> $null
    & docker network rm $network *> $null
    $env:MSSQL_SA_PASSWORD = $oldPassword
    $env:RENTAL_DB_CONNECTION = $oldConnection
    Stop-Transcript
}
