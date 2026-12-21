# syntax=docker/dockerfile:1

# The official Paperless-AI image plus the start script of the app. There are no
# RUN steps, so the images of all architectures build on one runner without
# emulation. The version is updated by .github/workflows/upstream.yaml.
ARG PAPERLESS_AI_VERSION=4.12.0

FROM ghcr.io/clusterzx/paperless-ai:${PAPERLESS_AI_VERSION} AS app

ENV PAPERLESS_AI_DATA_DIR=/data

COPY rootfs /

CMD ["node", "/usr/local/lib/ha-app/run.mjs"]

LABEL org.opencontainers.image.title="Home Assistant App: Paperless-AI" \
      org.opencontainers.image.description="AI tagging, OCR and chat with your documents for Paperless-ngx" \
      org.opencontainers.image.source="https://github.com/romulus-ai/paperless-ai-home-assistant" \
      org.opencontainers.image.url="https://github.com/romulus-ai/paperless-ai-home-assistant" \
      org.opencontainers.image.licenses="MIT"

FROM app AS app-amd64
LABEL io.hass.arch="amd64"

FROM app AS app-arm64
LABEL io.hass.arch="aarch64"

# hadolint ignore=DL3006
FROM app-${TARGETARCH}
