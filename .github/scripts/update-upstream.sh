#!/usr/bin/env bash
# Updates the app to the latest release of Paperless-AI once its image is
# published for all architectures: Dockerfile, version in config.yaml and
# CHANGELOG.md (with the release notes of Paperless-AI).
#
# Writes updated=true|false and version=<version> to $GITHUB_OUTPUT.
set -euo pipefail

app_dir="${APP_DIR:-paperless-ai}"
upstream_repo="clusterzx/paperless-ai"
upstream_image="ghcr.io/clusterzx/paperless-ai"
output="${GITHUB_OUTPUT:-/dev/stdout}"

dockerfile="${app_dir}/Dockerfile"
config="${app_dir}/config.yaml"
changelog="${app_dir}/CHANGELOG.md"

current="$(sed -n 's/^ARG PAPERLESS_AI_VERSION=//p' "${dockerfile}")"
if [[ -z "${current}" ]]; then
  echo "::error::No ARG PAPERLESS_AI_VERSION in ${dockerfile}"
  exit 1
fi

auth=()
if [[ -n "${GITHUB_TOKEN:-}" ]]; then
  auth=(-H "Authorization: Bearer ${GITHUB_TOKEN}")
fi
release="$(curl -fsSL -H "Accept: application/vnd.github+json" ${auth[@]+"${auth[@]}"} \
  "https://api.github.com/repos/${upstream_repo}/releases/latest")"
tag="$(jq -r '.tag_name' <<<"${release}")"
latest="${tag#v}"

if [[ ! "${latest}" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "::error::Unexpected release tag of Paperless-AI: ${tag}"
  exit 1
fi

newest="$(printf '%s\n%s\n' "${current}" "${latest}" | sort -V | tail -n 1)"
if [[ "${latest}" == "${current}" || "${newest}" != "${latest}" ]]; then
  echo "Paperless-AI ${current} is up to date (latest release: ${latest})"
  echo "updated=false" >>"${output}"
  exit 0
fi

# The image of a release is built after it is published.
platforms="$(docker buildx imagetools inspect --raw "${upstream_image}:${latest}" 2>/dev/null |
  jq -r '[.manifests[]?.platform | "\(.os)/\(.architecture)"] | join(" ")' || true)"
for platform in linux/amd64 linux/arm64; do
  if [[ " ${platforms} " != *" ${platform} "* ]]; then
    echo "::notice::Paperless-AI ${latest} is released, but ${upstream_image}:${latest} has no ${platform} image yet - trying again on the next run"
    echo "updated=false" >>"${output}"
    exit 0
  fi
done

echo "Updating Paperless-AI from ${current} to ${latest}"

sed -i.bak "s/^ARG PAPERLESS_AI_VERSION=.*/ARG PAPERLESS_AI_VERSION=${latest}/" "${dockerfile}"
sed -i.bak "s/^version: .*/version: \"${latest}\"/" "${config}"
rm -f "${dockerfile}.bak" "${config}.bak"

url="$(jq -r '.html_url' <<<"${release}")"
# Headings of the release notes go below the heading of the version.
notes="$(jq -r '.body // ""' <<<"${release}" | tr -d '\r' | sed -E 's/^#{1,6} /### /')"
{
  printf '# Changelog\n\n## %s\n\n- Update Paperless-AI to [%s](%s)\n' "${latest}" "${latest}" "${url}"
  if [[ -n "${notes//[[:space:]]/}" ]]; then
    printf '\n%s\n' "${notes}"
  fi
  awk 'NR == 1 && $0 == "# Changelog" { next } { print }' "${changelog}"
} >"${changelog}.new"
mv "${changelog}.new" "${changelog}"

{
  echo "updated=true"
  echo "version=${latest}"
} >>"${output}"
