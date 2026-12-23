param(
  [int]$Port = 8788,
  [switch]$Stop,
  [switch]$NoOpen,
  [switch]$Quiet
)

$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$siteDir = (Resolve-Path (Join-Path $scriptDir '..\..')).Path
$server = Join-Path $scriptDir 'server.js'
$pidFile = Join-Path $scriptDir '.editor.pid'
$outLog = Join-Path $scriptDir '.editor.log'
$errLog = Join-Path $scriptDir '.editor.err.log'

function Show-Message([string]$Text, [string]$Title = 'Boss翻译助手内容编辑台') {
  if ($Quiet) { Write-Host $Text; return }
  try {
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show($Text, $Title, 'OK', 'Information') | Out-Null
  } catch {
    Write-Host $Text
  }
}

function Test-Editor([int]$CheckPort) {
  try {
    $r = Invoke-WebRequest -Uri ("http://127.0.0.1:{0}/api/list" -f $CheckPort) -UseBasicParsing -TimeoutSec 1
    return ($r.StatusCode -eq 200 -and $r.Content -match '"posts"')
  } catch {
    return $false
  }
}

function Get-EditorProcesses {
  $found = @()
  try {
    Get-CimInstance Win32_Process -Filter "Name='node.exe'" | ForEach-Object {
      if ($_.CommandLine -and $_.CommandLine -match 'content-editor[\\/]+server\.js') {
        $p = Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue
        if ($p) { $found += $p }
      }
    }
  } catch { }
  return $found
}

if ($Stop) {
  $stopped = 0
  foreach ($p in Get-EditorProcesses) {
    try { Stop-Process -Id $p.Id -Force -ErrorAction Stop; $stopped++ } catch { }
  }
  if (Test-Path $pidFile) { Remove-Item $pidFile -Force -ErrorAction SilentlyContinue }
  if ($stopped -gt 0) { Show-Message "内容编辑台已停止（$stopped 个进程）。" }
  else { Show-Message "当前没有正在运行的内容编辑台。" }
  exit 0
}

if (Test-Editor $Port) {
  if (-not $NoOpen) { Start-Process ("http://127.0.0.1:{0}" -f $Port) }
  exit 0
}

for ($p = 8788; $p -le 8798; $p++) {
  if ($p -ne $Port -and (Test-Editor $p)) {
    if (-not $NoOpen) { Start-Process ("http://127.0.0.1:{0}" -f $p) }
    exit 0
  }
}

$node = $null
$candidates = @(
  'C:\Program Files\nodejs\node.exe',
  'C:\Program Files (x86)\nodejs\node.exe',
  (Join-Path $env:LOCALAPPDATA 'Programs\nodejs\node.exe')
)
foreach ($c in $candidates) {
  if ($c -and (Test-Path $c)) { $node = $c; break }
}
if (-not $node) {
  $cmd = Get-Command node.exe -ErrorAction SilentlyContinue
  if ($cmd) { $node = $cmd.Source }
}
if (-not $node) {
  Show-Message "没有找到 Node.js。请先安装 Node.js 后再启动内容编辑台。"
  exit 1
}

$chosenPort = $null
for ($p = $Port; $p -le ($Port + 20); $p++) {
  $inUse = $false
  $client = $null
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $ar = $client.BeginConnect('127.0.0.1', $p, $null, $null)
    if ($ar.AsyncWaitHandle.WaitOne(150, $false)) {
      try { $client.EndConnect($ar); $inUse = $true } catch { }
    }
  } catch { } finally {
    if ($client) { $client.Close() }
  }
  if (-not $inUse) { $chosenPort = $p; break }
}
if (-not $chosenPort) {
  Show-Message "没有找到可用端口（已检查 $Port 到 $($Port + 20)）。"
  exit 1
}

try {
  $argLine = '"{0}" {1}' -f $server, $chosenPort
  $proc = Start-Process -FilePath $node -ArgumentList $argLine -WorkingDirectory $scriptDir -WindowStyle Hidden -PassThru -RedirectStandardOutput $outLog -RedirectStandardError $errLog
  Set-Content -Path $pidFile -Value @([string]$proc.Id, [string]$chosenPort) -Encoding ASCII
} catch {
  Show-Message ("无法启动内容编辑台：" + $_.Exception.Message)
  exit 1
}

$ok = $false
for ($i = 0; $i -lt 80; $i++) {
  if (Test-Editor $chosenPort) { $ok = $true; break }
  if ($proc.HasExited) { break }
  Start-Sleep -Milliseconds 250
}

if (-not $ok) {
  $details = ''
  if (Test-Path $errLog) { $details = (Get-Content $errLog -Raw -ErrorAction SilentlyContinue) }
  if ($details) { $details = [Environment]::NewLine + [Environment]::NewLine + $details.Trim() }
  Show-Message ("内容编辑台启动失败。请检查 Node.js 是否可用。" + $details)
  exit 1
}

if (-not $NoOpen) { Start-Process ("http://127.0.0.1:{0}" -f $chosenPort) }
exit 0