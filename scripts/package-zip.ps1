$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$RootDir = Split-Path -Parent $PSScriptRoot
$OutZip = Join-Path $RootDir 'EDU-RACING-CHAMPIONSHIP-ULTIMATE-FINAL.zip'

if (Test-Path $OutZip) {
  Remove-Item -Force $OutZip
}

$TempDir = Join-Path ([System.IO.Path]::GetTempPath()) ("erc-pack-" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $TempDir | Out-Null

try {
  $ExcludeDirs = @('node_modules', '.git', 'dist', 'coverage', 'tmp', '.playwright-report', 'test-results', 'data')
  $ExcludeFiles = @('.env', '.env.local', '*.zip', '*.log', '*.pem', '*.key')

  Get-ChildItem -Path $RootDir -Recurse -Force | Where-Object {
    $full = $_.FullName
    $skip = $false
    foreach ($d in $ExcludeDirs) {
      if ($full -match ([regex]::Escape("\$d\") + '|' + [regex]::Escape("\$d$"))) {
        $skip = $true; break
      }
    }
    if (-not $skip -and -not $_.PSIsContainer) {
      foreach ($f in $ExcludeFiles) {
        if ($_.Name -like $f) { $skip = $true; break }
      }
    }
    -not $skip
  } | ForEach-Object {
    $rel = $_.FullName.Substring($RootDir.Length).TrimStart('\', '/')
    $dest = Join-Path $TempDir $rel
    if ($_.PSIsContainer) {
      New-Item -ItemType Directory -Force -Path $dest | Out-Null
    } else {
      $parent = Split-Path -Parent $dest
      if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
      Copy-Item -Path $_.FullName -Destination $dest -Force
    }
  }

  [System.IO.Compression.ZipFile]::CreateFromDirectory($TempDir, $OutZip)
  Write-Host "Created clean deliverable archive: $OutZip"
} finally {
  if (Test-Path $TempDir) { Remove-Item -Recurse -Force $TempDir }
}
