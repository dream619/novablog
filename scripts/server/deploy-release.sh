#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/www/wwwroot/next-blog}"
DEPLOY_DIR="${DEPLOY_DIR:-/www/wwwroot/next-blog-deploy}"
REPO_URL="${REPO_URL:-https://github.com/dream619/novablog.git}"
BRANCH="${BRANCH:-deploy}"
ARTIFACT_PATH="${ARTIFACT_PATH:-release/novablog-release.tar.gz}"
PM2_APP_NAME="${PM2_APP_NAME:-next-blog}"

mkdir -p "$DEPLOY_DIR"

if [ ! -d "$DEPLOY_DIR/.git" ]; then
  rm -rf "$DEPLOY_DIR"
  git clone -b "$BRANCH" "$REPO_URL" "$DEPLOY_DIR"
else
  git -C "$DEPLOY_DIR" fetch origin "$BRANCH"
  git -C "$DEPLOY_DIR" checkout "$BRANCH"
  git -C "$DEPLOY_DIR" reset --hard "origin/$BRANCH"
fi

if [ ! -f "$DEPLOY_DIR/$ARTIFACT_PATH" ]; then
  echo "Artifact not found: $DEPLOY_DIR/$ARTIFACT_PATH" >&2
  exit 1
fi

mkdir -p /tmp/novablog-deploy-backup

backup_path() {
  local source_path="$1"
  local backup_name="$2"
  if [ -e "$source_path" ]; then
    rm -rf "/tmp/novablog-deploy-backup/$backup_name"
    cp -a "$source_path" "/tmp/novablog-deploy-backup/$backup_name"
  fi
}

restore_path() {
  local backup_name="$1"
  local target_path="$2"
  if [ -e "/tmp/novablog-deploy-backup/$backup_name" ]; then
    rm -rf "$target_path"
    mkdir -p "$(dirname "$target_path")"
    cp -a "/tmp/novablog-deploy-backup/$backup_name" "$target_path"
  fi
}

backup_path "$APP_DIR/.env.local" "env.local"
backup_path "$APP_DIR/data" "data"
backup_path "$APP_DIR/public/files" "public-files"
backup_path "$APP_DIR/public/uploads" "public-uploads"
backup_path "$APP_DIR/node_modules" "node_modules"
backup_path "$APP_DIR/.deploy-package-lock.sha256" "package-lock-hash"

rm -rf "$APP_DIR/.next" "$APP_DIR/public"
rm -f "$APP_DIR/package.json" "$APP_DIR/package-lock.json" "$APP_DIR/next.config.mjs" "$APP_DIR/README.md" "$APP_DIR/release-manifest.json"

mkdir -p "$APP_DIR"
tar -xzf "$DEPLOY_DIR/$ARTIFACT_PATH" -C "$APP_DIR"

restore_path "env.local" "$APP_DIR/.env.local"
restore_path "data" "$APP_DIR/data"
restore_path "public-files" "$APP_DIR/public/files"
restore_path "public-uploads" "$APP_DIR/public/uploads"

current_lock_hash="$(sha256sum "$APP_DIR/package-lock.json" | awk '{print $1}')"
previous_lock_hash=""
if [ -f "/tmp/novablog-deploy-backup/package-lock-hash" ]; then
  previous_lock_hash="$(cat /tmp/novablog-deploy-backup/package-lock-hash || true)"
fi

if [ ! -d "$APP_DIR/node_modules" ] || [ "$current_lock_hash" != "$previous_lock_hash" ]; then
  rm -rf "$APP_DIR/node_modules"
  if [ -d "/tmp/novablog-deploy-backup/node_modules" ] && [ "$current_lock_hash" = "$previous_lock_hash" ]; then
    cp -a /tmp/novablog-deploy-backup/node_modules "$APP_DIR/node_modules"
  else
    (cd "$APP_DIR" && npm ci --omit=dev)
  fi
fi

printf '%s' "$current_lock_hash" > "$APP_DIR/.deploy-package-lock.sha256"
(cd "$APP_DIR" && pm2 restart "$PM2_APP_NAME")

echo "Deployment complete for $PM2_APP_NAME"
