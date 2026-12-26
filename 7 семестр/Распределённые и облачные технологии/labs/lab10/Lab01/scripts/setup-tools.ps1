param([string]$JenkinsVersion='2.580.3')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$runtime=Join-Path (Split-Path $root) '.local'
$downloads=Join-Path $runtime 'downloads'
New-Item -ItemType Directory -Force $downloads | Out-Null
$war=Join-Path $downloads 'jenkins.war'
if (-not (Test-Path $war)) { Invoke-WebRequest "https://get.jenkins.io/war-stable/$JenkinsVersion/jenkins.war" -OutFile $war }
$sha=Join-Path $downloads 'jenkins.sha256'
Invoke-WebRequest "https://get.jenkins.io/war-stable/$JenkinsVersion/jenkins.war.sha256" -OutFile $sha
if ((Get-FileHash $war -Algorithm SHA256).Hash -ne (Get-Content $sha -Raw).Trim().Split(' ')[0]) { throw 'Jenkins SHA256 mismatch' }
$javaRoot=Join-Path $runtime 'java21'
if (-not (Test-Path $javaRoot)) {
    $package=(Invoke-RestMethod 'https://api.adoptium.net/v3/assets/latest/21/hotspot?architecture=x64&image_type=jre&os=windows&vendor=eclipse')[0].binary.package
    $zip=Join-Path $downloads 'java21.zip'
    Invoke-WebRequest $package.link -OutFile $zip
    if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $package.checksum) { throw 'Java SHA256 mismatch' }
    Expand-Archive $zip -DestinationPath $javaRoot
}
$manager=Join-Path $downloads 'plugin-manager.jar'
if (-not (Test-Path $manager)) {
    $release=Invoke-RestMethod 'https://api.github.com/repos/jenkinsci/plugin-installation-manager-tool/releases/latest'
    $asset=$release.assets | Where-Object {$_.name -match '^jenkins-plugin-manager-.*\.jar$'} | Select-Object -First 1
    Invoke-WebRequest $asset.browser_download_url -OutFile $manager
}
$java=(Get-ChildItem $javaRoot -Recurse -Filter java.exe | Select-Object -First 1).FullName
& $java -jar $manager --war $war --plugin-download-directory (Join-Path $runtime 'jenkins/plugins') --plugins workflow-aggregator git pipeline-stage-view junit
if ($LASTEXITCODE -ne 0) { throw 'Plugin installation failed' }
Write-Host 'Portable Java, Jenkins and Pipeline/Git/JUnit plugins ready'
