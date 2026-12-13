#!/usr/bin/env bash
# Starts the app image the way the Supervisor does (options in /data/options.json)
# and checks that Paperless-AI comes up with its data in /data.
#
# Usage: smoke-test.sh <image>
set -euo pipefail

image="${1:?usage: smoke-test.sh <image>}"
port="${SMOKE_TEST_PORT:-3000}"
data="$(mktemp -d)"
container=""

cleanup() {
  if [[ -n "${container}" ]]; then
    echo "::group::Log of the app"
    docker logs "${container}" 2>&1 || true
    echo "::endgroup::"
    docker rm -f "${container}" >/dev/null 2>&1 || true
  fi
  docker run --rm -v "${data}:/data" --entrypoint rm "${image}" -rf /data/* /data/.[!.]* >/dev/null 2>&1 || true
  rm -rf "${data}"
}
trap cleanup EXIT

cat >"${data}/options.json" <<'EOF'
{
  "log_level": "debug",
  "env_vars": [
    { "name": "PAPERLESS_PUBLIC_URL", "value": "https://paperless.example.com" },
    { "name": "PAPERLESS_AI_PORT", "value": "4000" }
  ]
}
EOF

container="$(docker run -d -p "127.0.0.1:${port}:3000" -v "${data}:/data" -e TZ=Europe/Berlin "${image}")"

for _ in $(seq 1 60); do
  if curl -fsS "http://127.0.0.1:${port}/health" >/dev/null 2>&1; then
    break
  fi
  if [[ "$(docker inspect -f '{{.State.Running}}' "${container}")" != "true" ]]; then
    echo "::error::The app stopped during the start"
    exit 1
  fi
  sleep 2
done

curl -fsS "http://127.0.0.1:${port}/health" >/dev/null || {
  echo "::error::The web interface did not come up within 2 minutes"
  exit 1
}

logs="$(docker logs "${container}" 2>&1)"
fail() {
  echo "::error::$1"
  exit 1
}
grep -q "\[ha\] Environment variable PAPERLESS_PUBLIC_URL set from the app options" <<<"${logs}" ||
  fail "env_vars from the options were not applied"
grep -q "\[ha\] Ignoring the environment variable PAPERLESS_AI_PORT" <<<"${logs}" ||
  fail "A variable managed by the app was not refused"
grep -q "data directory: /data" <<<"${logs}" || fail "Paperless-AI does not use /data"
[[ -f "${data}/config.json" ]] || fail "No config.json in /data"

echo "Smoke test passed"
