$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$runtime=Join-Path (Split-Path $root) '.local'
$java=(Get-ChildItem (Join-Path $runtime 'java21') -Recurse -Filter java.exe | Select-Object -First 1).FullName
$war=Join-Path $runtime 'downloads/jenkins.war'
if (-not $java -or -not (Test-Path $war)) { throw 'Run scripts/setup-tools.ps1 first' }
$jenkinsHome=Join-Path $runtime 'jenkins'
$init=Join-Path $jenkinsHome 'init.groovy.d'
New-Item -ItemType Directory -Force $init | Out-Null
Copy-Item (Join-Path $root 'ci/jenkins-init.groovy') (Join-Path $init '10-lab10.groovy') -Force
$credentialPath=Join-Path $runtime 'jenkins-login.json'
if (Test-Path $credentialPath) { $login=Get-Content $credentialPath -Raw | ConvertFrom-Json }
else {
    $login=@{user='lab10';password=('Jenkins!'+[Guid]::NewGuid().ToString('N'))}
    $login | ConvertTo-Json | Set-Content $credentialPath -Encoding utf8
}
$env:JENKINS_HOME=$jenkinsHome
$env:LAB10_JENKINS_PASSWORD=$login.password
$env:GIT_CONFIG_COUNT='1'; $env:GIT_CONFIG_KEY_0='core.longpaths'; $env:GIT_CONFIG_VALUE_0='true'
$gitLog=Join-Path $runtime 'git-daemon.log'
$jenkinsLog=Join-Path $runtime 'jenkins.log'
$pidPath=Join-Path $runtime 'processes.json'
if (Test-Path $pidPath) {
    $running=Get-Content $pidPath -Raw | ConvertFrom-Json
    if ((Get-Process -Id $running.jenkins -ErrorAction SilentlyContinue) -and (Get-Process -Id $running.git -ErrorAction SilentlyContinue)) {
        Write-Host 'Jenkins already running at http://127.0.0.1:18080/'; exit 0
    }
}
$daemon=Start-Process -FilePath (Get-Command git).Source -ArgumentList @('daemon','--reuseaddr','--export-all',('--base-path="'+$runtime+'"'),'--listen=127.0.0.1','--port=19418') -WindowStyle Hidden -PassThru -RedirectStandardOutput $gitLog -RedirectStandardError (Join-Path $runtime 'git-daemon-error.log')
$jenkins=Start-Process -FilePath $java -ArgumentList @('-Xms256m','-Xmx768m','-Djenkins.install.runSetupWizard=false','-jar',('"'+$war+'"'),'--httpPort=18080','--httpListenAddress=127.0.0.1') -WindowStyle Hidden -PassThru -RedirectStandardOutput $jenkinsLog -RedirectStandardError (Join-Path $runtime 'jenkins-error.log')
@{git=$daemon.Id;jenkins=$jenkins.Id} | ConvertTo-Json | Set-Content $pidPath -Encoding utf8
$env:LAB10_JENKINS_PASSWORD=$null
Write-Host 'Jenkins starting at http://127.0.0.1:18080/; job RIOT-CICD'
Write-Host "Local login details: $credentialPath (do not commit this file)"
