#!/usr/bin/env bash
# Deploy www.dokos.io to Scaleway. Used by the GitLab CI jobs and by hand.
#
#   infra/scaleway/deploy.sh image            build the image from .output/ and push it, tagged with the commit
#   infra/scaleway/deploy.sh release [tag]    run that image (default: this commit) and empty the CDN cache
#
# Rollback: run `release <older tag>`, or "Rollback" on the production environment in GitLab
# (it reruns the older release job; the image is already in the registry, so nothing is rebuilt).
#
# Needs SCW_ACCESS_KEY and SCW_SECRET_KEY (the dokos-website-ci key). For `release`, also the
# container and CDN pipeline IDs: the CI variables SCW_SITE_CONTAINER_ID and SCW_SITE_PIPELINE_ID,
# or, by hand, the local infra/scaleway/resources.env written by setup.sh.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="${SITE_REPO:-$(cd "$HERE/../.." && pwd)}"
[[ -f "$HERE/resources.env" ]] && source "$HERE/resources.env"
CONTAINER_ID="${SCW_SITE_CONTAINER_ID:-${CONTAINER_ID:-}}"
PIPELINE_ID="${SCW_SITE_PIPELINE_ID:-${PIPELINE_ID:-}}"
REGION="${SCW_DEFAULT_REGION:-fr-par}"
REGISTRY="rg.$REGION.scw.cloud/dokos-website"
READY_TIMEOUT=600   # seconds

: "${SCW_SECRET_KEY:?SCW_SECRET_KEY is not set (dokos-website-ci key)}"
TAG="${2:-${CI_COMMIT_SHA:-$(git -C "$REPO" rev-parse HEAD)}}"
TAG="${TAG:0:12}"
IMAGE="$REGISTRY/site:$TAG"

image() {
  [[ -f "$REPO/.output/server/index.mjs" ]] || { echo "No .output/: run 'yarn build' first."; exit 1; }
  echo "$SCW_SECRET_KEY" | docker login "rg.$REGION.scw.cloud" -u nologin --password-stdin
  docker build --pull -t "$IMAGE" "$REPO"
  docker push "$IMAGE"
  echo "Pushed $IMAGE"
}

container_field() { scw container container get "$CONTAINER_ID" region="$REGION" -o json | jq -r "$1"; }

# expect <path> <status> [location]: one request, no redirect followed.
expect() {
  local out code location
  out=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$ENDPOINT$1")
  code="${out%% *}"; location="${out#* }"
  [[ "$code" == "$2" ]] || { echo "$1: $code, expected $2"; exit 1; }
  [[ -z "${3:-}" || "$location" == "$ENDPOINT$3" ]] || { echo "$1: Location $location, expected $3"; exit 1; }
}

# Print what we know when a deployment does not finish, then stop.
diagnose() {
  echo "Deployment of $IMAGE did not finish: $1"
  scw container container get "$CONTAINER_ID" region="$REGION" -o json \
    | jq -r '"  status: \(.status)\n  error: \(.error_message // "none")\n  image: \(.image)\n  updated at: \(.updated_at)\n  ready at: \(.ready_at // "never")"' || true
  local endpoint code
  endpoint="https://$(container_field '.public_endpoint // .domain_name' 2>/dev/null | sed 's#^https://##' || true)"
  code=$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$endpoint/fr" || true)
  echo "  $endpoint/fr answers $code: until a deployment is ready, the previous revision keeps serving."
  # Best effort: Scaleway incidents about containers or the registry often explain a stuck deployment.
  curl -s -m 10 https://status.scaleway.com/api/v2/incidents/unresolved.json \
    | jq -r '.incidents[]? | select(.name | test("contain|registry"; "i")) | "  Scaleway incident: \(.name) [\(.status)]"' 2>/dev/null || true
  echo "  Check the container logs in Cockpit, then run the release job again (the image is already pushed)."
  exit 1
}

# wait_settled <what>: wait until the container leaves its transient states. Prints its final status.
wait_settled() {
  local waited=0 status
  while true; do
    status=$(container_field '.status')
    [[ "$status" == "ready" || "$status" == "error" ]] && { echo "$status"; return; }
    (( waited >= READY_TIMEOUT )) && diagnose "$1: still '$status' after ${READY_TIMEOUT}s" >&2
    echo "  status: $status" >&2
    sleep 15; waited=$((waited + 15))
  done
}

release() {
  : "${CONTAINER_ID:?No container ID: set SCW_SITE_CONTAINER_ID, or run setup.sh container}"

  # A deployment from an earlier run can still be in progress: let it finish before we start ours.
  local status
  status=$(container_field '.status')
  if [[ "$status" != "ready" && "$status" != "error" ]]; then
    echo "The container is '$status' from an earlier deployment; waiting for it to settle."
    wait_settled "earlier deployment" >/dev/null
  fi

  echo "Deploying $IMAGE to container $CONTAINER_ID"
  scw container container update "$CONTAINER_ID" region="$REGION" image="$IMAGE" >/dev/null

  # The update starts a deployment; wait until the container is ready on the new image.
  sleep 10
  status=$(wait_settled "new deployment")
  [[ "$status" == "error" ]] && diagnose "the container reported an error"
  [[ "$(container_field '.image')" == "$IMAGE" ]] || diagnose "the container is ready but does not run $IMAGE"

  # Smoke test on the container's own endpoint, before the cache is emptied.
  ENDPOINT="https://$(container_field '.public_endpoint // .domain_name' | sed 's#^https://##')"
  expect /fr 200
  expect /fr/tarifs 200
  expect /api/search.json 200
  expect /pricing 301 /fr/tarifs
  expect /modules/ocr 301 /fr/modules/etransactions
  expect /features/ventes 301 /fr/modules/ventes
  expect /fr/tarifs/ 301 /fr/tarifs
  echo "Container ready: $ENDPOINT"

  if [[ -n "${PIPELINE_ID:-}" ]]; then
    scw edge-services purge-request create pipeline-id="$PIPELINE_ID" all=true >/dev/null
    echo "CDN cache emptied."
  fi
}

case "${1:-}" in
  image) image ;;
  release) release ;;
  *) sed -n '2,12p' "$0"; exit 1 ;;
esac
