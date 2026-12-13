# Paperless-AI for Home Assistant

[![Build][build-badge]][build]
[![Release][release-badge]][releases]
![Supports aarch64 Architecture][aarch64-shield]
![Supports amd64 Architecture][amd64-shield]
[![License][license-badge]](LICENSE)

A Home Assistant app (formerly *add-on*) for
[Paperless-AI](https://github.com/clusterzx/paperless-ai): AI tagging, OCR
and chat with your documents, made to work with the
[Paperless-ngx app](https://github.com/BenoitAnastay/home-assistant-addons-repository).

[![Add repository to Home Assistant][repository-badge]][repository]

## Apps in this repository

### [Paperless-AI](./paperless-ai)

Paperless-AI fills in title, tags, correspondent, document type, date and
custom fields of your documents and lets you ask questions about your whole
archive, with answers that cite their sources. OpenAI, Anthropic, Azure
OpenAI, Ollama (fully local) and every OpenAI-compatible API work.

What the app adds:

- **Paperless-ngx app integration**: finds the Paperless-ngx app on the same
  Home Assistant, suggests its internal address in the setup wizard and tells
  you in the log how to fix the host name check of Paperless-ngx 3.5+
- **Official image**: runs the unchanged image of Paperless-AI, new releases
  arrive within a day
- **Home Assistant backups**: data in the app folder, backed up cold (the
  SQLite databases stay consistent), without downloaded models
- **Folders**: `/share` and `/media` for watch folders, exports and backups,
  `/ssl` for own certificates
- **Options**: log level and any environment variable of Paperless-AI

Documentation: [paperless-ai/DOCS.md](paperless-ai/DOCS.md) (also the
*Documentation* tab of the app in Home Assistant).

## Installation

1. Click the button above, or add
   `https://github.com/romulus-ai/paperless-ai-home-assistant` in
   *Settings → Apps → App store → ⋮ → Repositories*.
2. Install **Paperless-AI**, start it and open the log.
3. Click **Open Web UI** and complete the setup wizard.

The [documentation](paperless-ai/DOCS.md) explains the connection to the
Paperless-ngx app step by step.

## Compatibility

| | |
| --- | --- |
| Architectures | `amd64`, `aarch64` |
| Paperless-ngx | 2.x and 3.x, as an app on the same Home Assistant or anywhere in the network |
| Paperless-ngx apps found automatically | [BenoitAnastay](https://github.com/BenoitAnastay/home-assistant-addons-repository) (stable and edge), [alexbelgium](https://github.com/alexbelgium/hassio-addons) (archived), every app with the slug `paperless-ngx`, `paperless_ngx` or `paperless_ng` |
| Ingress | not supported (Paperless-AI cannot run below a sub-path yet) |
| NVIDIA/CUDA | not supported, OCR runs on the CPU |

## How releases work

The version of the app follows Paperless-AI: app `4.9.4` contains
Paperless-AI `4.9.4`. Changes to the app alone get a fourth number
(`4.9.4.1`), which Home Assistant sorts correctly.

| Workflow | When | What |
| --- | --- | --- |
| [Build](.github/workflows/build.yaml) | pull requests; pushes to `main` that change `config.yaml`, `Dockerfile` or `rootfs/` | lint (app linter, hadolint, shellcheck), smoke test of the image; on `main`, when the version has no release yet: multi-arch image to GHCR and a GitHub release with the notes from `CHANGELOG.md` |
| [Upstream update](.github/workflows/upstream.yaml) | daily, or by hand | new release of Paperless-AI with images for both architectures → update `Dockerfile`, `config.yaml` and `CHANGELOG.md`, commit, then build and release |

Documentation changes start no workflow. The image has no `RUN` steps, so
both architectures build on one runner without emulation in about a minute.

### Releasing a change of the app

1. Change the app, raise `version` in
   [paperless-ai/config.yaml](paperless-ai/config.yaml) (e.g. `4.9.4` →
   `4.9.4.1`) and add a section to
   [paperless-ai/CHANGELOG.md](paperless-ai/CHANGELOG.md).
2. Push to `main`. The build publishes `ghcr.io/romulus-ai/app-paperless-ai:<version>`
   and creates the release `v<version>`.

A change without a new version is tested but not published: an existing
image tag is never overwritten.

### First-time setup of the repository

- The package `app-paperless-ai` has to be public, otherwise Home Assistant
  cannot pull the image. It took over the visibility of this public
  repository; check *Packages → app-paperless-ai → Package settings* if a
  pull fails.
- GitHub turns off scheduled workflows of repositories without activity for
  60 days; re-enable *Upstream update* in the *Actions* tab if that happens.

## Development

```bash
# Build and test the image locally (native architecture)
docker buildx build --load -t app-paperless-ai:test paperless-ai
.github/scripts/smoke-test.sh app-paperless-ai:test

# Lint the app configuration
uvx --from git+https://github.com/frenck/action-app-linter app-linter ./paperless-ai
```

To test on a Home Assistant without publishing, copy `paperless-ai/` to the
local apps folder (`/addons`, e.g. with the Samba share app) and remove the
`image` line from `config.yaml`: the Supervisor then builds the app locally
and shows it under *Local apps*.

Structure:

```text
paperless-ai/
├── config.yaml                  # app configuration (version, options, ports, folders)
├── Dockerfile                   # official image + start script, no RUN steps
├── rootfs/usr/local/lib/ha-app/
│   └── run.mjs                  # options → environment, finds Paperless-ngx, starts Paperless-AI
├── DOCS.md / README.md          # Documentation and Info tab in Home Assistant
├── CHANGELOG.md                 # shown in the update dialog, source of the release notes
└── translations/                # option names in English and German
.github/
├── workflows/build.yaml         # lint, smoke test, publish, release
├── workflows/upstream.yaml      # daily update to new Paperless-AI releases
└── scripts/                     # smoke test and update script
```

## Credits

[Paperless-AI](https://github.com/clusterzx/paperless-ai) is made by
clusterzx and contributors (MIT). Icon and logo are from Paperless-AI. This
repository only packages it for Home Assistant and is not affiliated with
the Paperless-AI or Paperless-ngx projects.

[build-badge]: https://github.com/romulus-ai/paperless-ai-home-assistant/actions/workflows/build.yaml/badge.svg
[build]: https://github.com/romulus-ai/paperless-ai-home-assistant/actions/workflows/build.yaml
[release-badge]: https://img.shields.io/github/v/release/romulus-ai/paperless-ai-home-assistant
[releases]: https://github.com/romulus-ai/paperless-ai-home-assistant/releases
[license-badge]: https://img.shields.io/github/license/romulus-ai/paperless-ai-home-assistant
[aarch64-shield]: https://img.shields.io/badge/aarch64-yes-green.svg
[amd64-shield]: https://img.shields.io/badge/amd64-yes-green.svg
[repository-badge]: https://my.home-assistant.io/badges/supervisor_store.svg
[repository]: https://my.home-assistant.io/redirect/supervisor_store/?repository_url=https%3A%2F%2Fgithub.com%2Fromulus-ai%2Fpaperless-ai-home-assistant
