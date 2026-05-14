param(
  [string]$ArtifactName = "novablog-release",
  [string]$OutputDir = "release"
)

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$bundleRoot = Join-Path $root ".release-temp"
$bundleDir = Join-Path $bundleRoot "bundle"
$outputPath = Join-Path $root $OutputDir
$artifactPath = Join-Path $outputPath "$ArtifactName.tar.gz"
$manifestPath = Join-Path $outputPath "release-manifest.json"

if (Test-Path $bundleRoot) {
  Remove-Item -LiteralPath $bundleRoot -Recurse -Force
}
if (Test-Path $outputPath) {
  Remove-Item -LiteralPath $outputPath -Recurse -Force
}

New-Item -ItemType Directory -Path $bundleDir | Out-Null
New-Item -ItemType Directory -Path $outputPath | Out-Null

Push-Location $root
try {
  npm run build

  $nextBundleDir = Join-Path $bundleDir ".next"
  New-Item -ItemType Directory -Path $nextBundleDir | Out-Null

  $nextCopyTargets = @(
    ".next\\server",
    ".next\\static",
    ".next\\BUILD_ID",
    ".next\\app-path-routes-manifest.json",
    ".next\\build-manifest.json",
    ".next\\images-manifest.json",
    ".next\\next-minimal-server.js.nft.json",
    ".next\\next-server.js.nft.json",
    ".next\\package.json",
    ".next\\prerender-manifest.json",
    ".next\\react-loadable-manifest.json",
    ".next\\required-server-files.json",
    ".next\\required-server-files.js",
    ".next\\routes-manifest.json"
  )

  foreach ($target in $nextCopyTargets) {
    if (Test-Path $target) {
      Copy-Item -LiteralPath $target -Destination $nextBundleDir -Recurse -Force
    }
  }

  $copyTargets = @(
    "public",
    "package.json",
    "package-lock.json",
    "next.config.mjs",
    "README.md"
  )

  foreach ($target in $copyTargets) {
    if (Test-Path $target) {
      Copy-Item -LiteralPath $target -Destination $bundleDir -Recurse -Force
    }
  }

  $commit = (git rev-parse --short HEAD 2>$null)
  if (-not $commit) {
    $commit = "untracked"
  }

  $manifest = [ordered]@{
    artifact = "$ArtifactName.tar.gz"
    builtAt = (Get-Date).ToString("s")
    sourceCommit = $commit.Trim()
    node = (node -v).Trim()
    next = "16.2.6"
  } | ConvertTo-Json

  Set-Content -LiteralPath (Join-Path $bundleDir "release-manifest.json") -Value $manifest -Encoding utf8
  Set-Content -LiteralPath $manifestPath -Value $manifest -Encoding utf8

  tar -czf $artifactPath -C $bundleDir .
  $artifactSizeMB = [math]::Round(((Get-Item $artifactPath).Length / 1MB), 2)
  Write-Host "Artifact size: ${artifactSizeMB}MB"
  Write-Host "Release artifact created at $artifactPath"
}
finally {
  Pop-Location
}
