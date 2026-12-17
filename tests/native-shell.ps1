$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$binary = Join-Path $root 'src-tauri\target\debug\rustapp.exe'
if (!(Test-Path -LiteralPath $binary -PathType Leaf)) {
  throw 'Run npm run tauri build -- --debug --no-bundle first.'
}
$portProbe = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
$portProbe.Start()
try { $port = $portProbe.LocalEndpoint.Port } finally { $portProbe.Stop() }
$oldArgs = $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS
$oldProfile = $env:WEBVIEW2_USER_DATA_FOLDER
$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = "--remote-debugging-port=$port --remote-debugging-address=127.0.0.1"
$env:WEBVIEW2_USER_DATA_FOLDER = Join-Path $root "src-tauri\target\smoke-profile-$port"
$app = $null
try {
  $app = Start-Process -FilePath $binary -WindowStyle Hidden -PassThru
  $endpoint = "http://127.0.0.1:$port/json/version"
  $deadline = (Get-Date).AddSeconds(25)
  do {
    try { $ready = Invoke-RestMethod -Uri $endpoint -TimeoutSec 1 } catch { $ready = $null }
    if (!$ready) { Start-Sleep -Milliseconds 250 }
  } until ($ready -or $app.HasExited -or (Get-Date) -gt $deadline)
  if (!$ready) { throw 'Native WebView did not become available.' }
  node (Join-Path $PSScriptRoot 'native-shell.mjs') $port
  if ($LASTEXITCODE -ne 0) { throw 'Native shell smoke tests failed.' }
  if (!$app.WaitForExit(5000)) { throw 'The native Close button did not exit the app.' }
  Write-Output 'Native Close button verified.'
} finally {
  if ($app -and !$app.HasExited) { $app.Kill(); $app.WaitForExit(5000) | Out-Null }
  $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = $oldArgs
  $env:WEBVIEW2_USER_DATA_FOLDER = $oldProfile
}
