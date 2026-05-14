param(
  [string]$RemoteName = "origin",
  [string]$Branch = "deploy",
  [string]$RepoUrl = "https://github.com/dream619/novablog.git",
  [string]$ArtifactName = "novablog-release.tar.gz"
)

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$releaseDir = Join-Path $root "release"
$artifactPath = Join-Path $releaseDir $ArtifactName
$manifestPath = Join-Path $releaseDir "release-manifest.json"
$deployScript = Join-Path $root "scripts\server\deploy-release.sh"
$tmpRoot = Join-Path $env:TEMP "novablog-release-publish"
$cloneDir = Join-Path $tmpRoot "deploy-branch"

if (-not (Test-Path $artifactPath)) {
  throw "Missing artifact: $artifactPath. Run npm run release:build first."
}
if (-not (Test-Path $deployScript)) {
  throw "Missing deploy script: $deployScript"
}

$existingRemote = git remote get-url $RemoteName 2>$null
if (-not $existingRemote) {
  git remote add $RemoteName $RepoUrl
}

if (Test-Path $tmpRoot) {
  Remove-Item -LiteralPath $tmpRoot -Recurse -Force
}
New-Item -ItemType Directory -Path $tmpRoot | Out-Null

Push-Location $tmpRoot
try {
  git clone $RepoUrl $cloneDir | Out-Null
}
finally {
  Pop-Location
}

Push-Location $cloneDir
try {
  $remoteBranchExists = (git ls-remote --heads origin $Branch)
  if ($remoteBranchExists) {
    git fetch origin $Branch | Out-Null
    git checkout $Branch
    git pull origin $Branch
  }
  else {
    git checkout --orphan $Branch
    Get-ChildItem -Force | Where-Object { $_.Name -ne ".git" } | Remove-Item -Recurse -Force
  }

  Get-ChildItem -Force | Where-Object { $_.Name -ne ".git" } | Remove-Item -Recurse -Force

  New-Item -ItemType Directory -Path "release" | Out-Null
  New-Item -ItemType Directory -Path "scripts\server" -Force | Out-Null

  Copy-Item -LiteralPath $artifactPath -Destination (Join-Path $cloneDir "release\$ArtifactName") -Force
  Copy-Item -LiteralPath $manifestPath -Destination (Join-Path $cloneDir "release\release-manifest.json") -Force
  Copy-Item -LiteralPath $deployScript -Destination (Join-Path $cloneDir "scripts\server\deploy-release.sh") -Force

  $readme = @"
# NovaBlog Deploy Branch

This branch stores the prebuilt release artifact used by the production server.

- Artifact: release/$ArtifactName
- Deploy script: scripts/server/deploy-release.sh
"@
  Set-Content -LiteralPath (Join-Path $cloneDir "README.md") -Value $readme -Encoding utf8

  git add .
  $status = git status --short
  if (-not $status) {
    Write-Host "No deploy branch changes to publish."
    return
  }

  $commit = (Get-Content -LiteralPath $manifestPath | ConvertFrom-Json).sourceCommit
  git commit -m "release: $commit"
  git push origin $Branch
}
finally {
  Pop-Location
  if (Test-Path $tmpRoot) {
    Remove-Item -LiteralPath $tmpRoot -Recurse -Force
  }
}
