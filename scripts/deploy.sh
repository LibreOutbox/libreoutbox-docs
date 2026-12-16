#!/usr/bin/env bash
# Deploys the documentation to Cloudflare Pages (Direct Upload) from a maintainer's machine.
#
# Only the commit at origin/main is deployed, never the working tree:
# 1. Check that commit out, with its history, into a temporary directory: the build dates each page by
#    its last commit.
# 2. In the pinned Node.js container, add Git from the Alpine package repository, install the
#    dependencies from the lockfile without install scripts, verify their registry signatures, and run
#    the full quality gate (`npm run check`).
# 3. Confirm the commit to deploy.
# 4. In a second container, which mounts out/ read-only, install a pinned Wrangler without install
#    scripts, sign in to Cloudflare in the browser (OAuth device flow, limited to the scopes the upload
#    needs), upload out/, then sign out, which revokes the sign-in. No credential is stored on the
#    machine. Set CLOUDFLARE_ACCOUNT_ID to skip Wrangler's account selection.
#
# Requirements: git and Docker. Usage: scripts/deploy.sh
# Settings for the production build, such as analytics, go in .env.production (gitignored).
set -euo pipefail

readonly NODE_IMAGE="node:26.14.0-alpine3.25@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb"
# Raise by hand, to a release at least 7 days old.
readonly WRANGLER_VERSION="4.171.0"
readonly PAGES_PROJECT="libreoutbox-docs"
readonly NPM_CACHE_VOLUME="libreoutbox-npm-cache"

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

echo "Fetching origin/main..."
git fetch --quiet origin main
commit="$(git rev-parse origin/main)"
subject="$(git log -1 --format=%s "$commit")"

workdir="$(mktemp -d)"
trap 'rm -rf "$workdir"' EXIT

echo "Checking out ${commit:0:7} (${subject})..."
git init --quiet "$workdir"
git -C "$workdir" fetch --quiet "$repo_root" refs/remotes/origin/main
git -C "$workdir" checkout --quiet --detach "$commit"

# Production settings that are not committed, such as analytics (see "Analytics" in AGENTS.md), live in
# the repository's .env.production, which git ignores and so is not in the export. Copy it in; the
# build reads it as usual.
if [ -f "$repo_root/.env.production" ]; then
  cp "$repo_root/.env.production" "$workdir/.env.production"
  echo "Using .env.production"
fi

echo "Installing, verifying and checking in ${NODE_IMAGE%@*}..."
# The Next.js build needs about 3 GB.
docker run --rm --memory=4g \
  -e NEXT_TELEMETRY_DISABLED=1 \
  -v "$workdir":/app -w /app \
  -v "$NPM_CACHE_VOLUME":/root/.npm \
  "$NODE_IMAGE" \
  sh -c '
    set -e
    apk add --no-cache git >/dev/null
    git config --global --add safe.directory /app
    npm ci --ignore-scripts
    npm audit signatures
    npm run check
  '

read -rp "Deploy ${commit:0:7} (${subject}) to the '${PAGES_PROJECT}' project? [y/N] " answer
if [ "$answer" != "y" ]; then
  echo "Not deployed."
  exit 1
fi

export COMMIT="$commit" SUBJECT="$subject" PAGES_PROJECT WRANGLER_VERSION
account_env=()
if [ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  account_env=(-e CLOUDFLARE_ACCOUNT_ID)
fi

# Values are passed by name (-e VAR) and expanded inside the container, never interpolated into the
# command. The sign-in lives only in this container and is revoked by `wrangler logout`.
docker run --rm -it --memory=2g \
  ${account_env[@]+"${account_env[@]}"} \
  -e COMMIT -e SUBJECT -e PAGES_PROJECT -e WRANGLER_VERSION \
  -e WRANGLER_SEND_METRICS=false \
  -e npm_config_ignore_scripts=true \
  -e npm_config_min_release_age=7 \
  -v "$workdir/out":/site:ro -w /tmp/deploy \
  "$NODE_IMAGE" \
  sh -c '
    set -e
    npm install --no-save --no-fund --no-audit "wrangler@$WRANGLER_VERSION" >/dev/null
    wrangler=./node_modules/.bin/wrangler
    "$wrangler" login --device --browser=false --scopes account:read user:read pages:write
    status=0
    "$wrangler" pages deploy /site --project-name="$PAGES_PROJECT" --branch=main \
      --commit-hash="$COMMIT" --commit-message="$SUBJECT" --commit-dirty=false || status=$?
    "$wrangler" logout || true
    exit "$status"
  '
