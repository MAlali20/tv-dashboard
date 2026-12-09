# Builds TVDashboard.wgt (signed) and, with -Install, puts it on the TV.
# Usage (PowerShell, from anywhere):
#   .\tizen\build.ps1 -Profile TVDash                  # only build the .wgt
#   .\tizen\build.ps1 -Profile TVDash -Install         # build + install on the TV
param(
  [Parameter(Mandatory=$true)][string]$Profile,   # certificate profile name from Certificate Manager
  [string]$TvIp = "192.168.1.219",
  [string]$TizenRoot = "C:\tizen-studio",
  [switch]$Install
)
$ErrorActionPreference = "Stop"
$repo  = Split-Path -Parent $PSScriptRoot
$build = Join-Path $env:TEMP "tv-dashboard-wgt"
$tizen = Join-Path $TizenRoot "tools\ide\bin\tizen.bat"
$sdb   = Join-Path $TizenRoot "tools\sdb.exe"

# 1. clean build folder with only the files the app needs (photos + scripts bundled, works offline)
if (Test-Path $build) { Remove-Item -Recurse -Force $build }
New-Item -ItemType Directory $build | Out-Null
foreach ($f in "index.html","app.js","config.js","style.css","credits.txt") { Copy-Item (Join-Path $repo $f) $build }
foreach ($d in "lib","photos","sounds") { Copy-Item -Recurse (Join-Path $repo $d) $build }
Copy-Item (Join-Path $PSScriptRoot "config.xml") $build
Copy-Item (Join-Path $PSScriptRoot "icon.png")   $build

# 2. the TV's own API file (lives inside the TV, not on the internet) - only in the app copy
$html = Join-Path $build "index.html"
$text = [IO.File]::ReadAllText($html)
$text = $text.Replace('<script src="config.js"></script>',
  '<script src="$WEBAPIS/webapis/webapis.js"></script>' + "`n" + '<script src="config.js"></script>')
[IO.File]::WriteAllText($html, $text, (New-Object Text.UTF8Encoding $false))

# 3. package + sign with your Samsung certificate profile
& $tizen package -t wgt -s $Profile -- $build
$wgt = Get-ChildItem $build -Filter *.wgt | Select-Object -First 1
if (-not $wgt) { throw "No .wgt was made - check the messages above." }
Copy-Item $wgt.FullName (Join-Path $PSScriptRoot "TVDashboard.wgt") -Force
Write-Host "Built: $(Join-Path $PSScriptRoot 'TVDashboard.wgt')"

# 4. optional: install on the TV (Developer Mode must be ON with this laptop's IP)
if ($Install) {
  & $sdb connect $TvIp
  $serial = (& $sdb devices | Select-String $TvIp | Select-Object -First 1).ToString().Split()[0]
  & $tizen install -n $wgt.Name -s $serial -- $build
}
