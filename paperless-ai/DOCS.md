# Home Assistant App: Paperless-AI

[Paperless-AI](https://github.com/clusterzx/paperless-ai) analyzes your
documents and fills in title, tags, correspondent, document type, date and
custom fields. It lets you ask questions about your whole archive in natural
language, reads scans with OCR and can run as an extension of Paperless-ngx or
with its own built-in archive.

This app runs the official Paperless-AI image. Almost everything is
configured in the web interface of Paperless-AI; the app takes care of the
Home Assistant side: storage, backups, network and finding the Paperless-ngx
app.

## Installation

1. Add this repository to Home Assistant:

   [![Add repository][repository-badge]][repository]

   or *Settings → Apps → App store → ⋮ → Repositories* and add
   `https://github.com/romulus-ai/paperless-ai-home-assistant`.
2. Install **Paperless-AI** and start it.
3. Open the log of the app: it tells you whether it found the Paperless-ngx
   app and under which addresses Paperless-AI can be reached.
4. Click **Open Web UI** (port 3000) and complete the setup wizard.

> [!IMPORTANT]
> Until the first account exists, the setup wizard is open to everyone who
> can reach port 3000. Complete it right after the first start, and do not
> forward the port to the internet.

## With the Paperless-ngx app

The app works with the Paperless-ngx app of
[BenoitAnastay/home-assistant-addons-repository][paperless-app] (and other
Paperless-ngx apps on the same Home Assistant). Paperless-AI talks to
Paperless-ngx directly over the internal network of Home Assistant; neither
app needs an open port for that.

### 1. Find the address

At every start the app looks for an installed Paperless-ngx app and writes
its address to the log, for example:

```text
INFO  [ha] Found the Paperless-ngx app (ca5234a0_paperless-ngx, started) - its URL for Paperless-AI: http://ca5234a0-paperless-ngx:8000
```

On the first start the setup wizard already shows this address as the
Paperless-ngx URL. You can still change it there.

| Paperless-ngx app | URL for Paperless-AI |
| --- | --- |
| BenoitAnastay, stable | `http://ca5234a0-paperless-ngx:8000` |
| BenoitAnastay, edge | `http://44849f5f-paperless-ngx:8000` |
| Paperless-ngx in its own Docker/VM | the address you open it with, e.g. `http://192.168.1.20:8000` |

### 2. Create an API user

Create a dedicated user in Paperless-ngx with permission to *view* and
*change* documents, tags, correspondents, document types and custom fields,
and copy its token (*Profile → API Auth Token*). Paste the token into the
setup wizard. Only documents this user may change are processed.

### 3. Allow the host name (Paperless-ngx 3.5 and newer)

Since version 3.5, Paperless-ngx only accepts requests for the host of its
`PAPERLESS_URL` when that is set, and the Paperless-ngx app always sets it.
The connection test in the wizard then fails with *does not accept the host
name … (HTTP 400)*, and the log of this app says what to do.

Add the internal host name to `paperless.conf` in the public configuration
folder of the Paperless-ngx app, for example with the *Samba share* or
*File editor* app:

```ini
# /addon_configs/ca5234a0_paperless-ngx/paperless.conf
PAPERLESS_ALLOWED_HOSTS=ca5234a0-paperless-ngx
```

If the file already has a `PAPERLESS_ALLOWED_HOSTS` line, add the host name
to it, separated by a comma. Restart the Paperless-ngx app afterwards.

### 4. Links to your documents

Paperless-AI links to documents in Paperless-ngx (history, search, chat).
The internal address does not work in your browser, so set the address you
open Paperless-ngx with in *Settings → Archive & connection → Public URL*,
for example `http://homeassistant.local:8001` (with the port you set under
*Network* of the Paperless-ngx app) or `https://paperless.example.com`
(reverse proxy). Links into the Home Assistant sidebar (Ingress) are not
possible.

### 5. Instant processing (optional)

Without this, Paperless-AI picks up new documents on its schedule
(*every 30 minutes* by default). To process them as soon as Paperless-ngx has
consumed them:

1. Paperless-ngx → *Workflows* → *Add workflow*, trigger **Document Added**.
2. Action **Webhook**:
   - URL: `http://db2169f1-paperless-ai:3000/api/webhook/document`
     (the log of this app shows the exact address at every start)
   - *Use parameters for webhook body*, parameter `url` = `{{ doc_url }}`
   - Header `x-api-key` = the API key from Paperless-AI
     *Settings → API & webhooks*

## AI provider

Choose the provider in the setup wizard.

- **OpenAI, Anthropic, Azure, OpenAI-compatible APIs**: API key and model,
  nothing else to do.
- **Ollama app on the same Home Assistant**: the log of this app shows its
  address, e.g. `http://abcd1234-ollama:11434`.
- **Ollama on another computer**: `http://<IP of the computer>:11434`. Ollama
  has to listen on the network (`OLLAMA_HOST=0.0.0.0`). `localhost` and
  `host.docker.internal` do not work in a Home Assistant app.

## Folders

| Path in Paperless-AI | Contents | In the Home Assistant backup |
| --- | --- | --- |
| `/data` | database, settings, files of the built-in archive, models | yes (without models and caches) |
| `/share` | e.g. watch folders for scanners, exports, backups | if you include *Share* |
| `/media` | e.g. a NAS mounted in Home Assistant | if you include *Media* |
| `/ssl` | certificates (read-only) | if you include *SSL* |

Examples:

- **Watch folder of the built-in archive** (scanner or Samba share):
  create `/share/paperless-ai/scans` and set it in *Settings → Archive &
  connection → Watch folder*. Watch folders inside `/data` are refused.
- **Backups of Paperless-AI on another disk**: mount the disk in *Settings →
  System → Storage* of Home Assistant, then set the folder in *Settings →
  Backup* of Paperless-AI to `/media/<name>/paperless-ai` (or use `BACKUP_DIR`).
- **Exports to `/share`**: set the environment variable
  `PAPERLESS_AI_EXPORT_DIR=/share/paperless-ai/exports`.

## Configuration

Everything is set in the web interface of Paperless-AI. The app has only two
options:

```yaml
log_level: info
env_vars:
  - name: PAPERLESS_PUBLIC_URL
    value: https://paperless.example.com
  - name: TRUST_PROXY
    value: "1"
```

### Option: `log_level`

`trace`, `debug`, `info` (default), `warn`, `error` or `fatal`.

### Option: `env_vars`

Any [environment variable of Paperless-AI][configuration]. Environment
variables override the settings of the web interface, which then shows them
as locked. Use them for settings you want to keep in the app configuration;
leave everything else to the web interface. Only names are written to the
log, never values.

`PAPERLESS_AI_PORT`, `PAPERLESS_AI_HOST` and `PAPERLESS_AI_DATA_DIR` are set
by the app and cannot be changed. The time zone comes from Home Assistant.

Useful variables:

| Variable | What for |
| --- | --- |
| `PAPERLESS_PUBLIC_URL` | address of Paperless-ngx in your browser (links) |
| `TRUST_PROXY` | behind a reverse proxy, e.g. the *NGINX Proxy Manager* app: `1` |
| `PAPERLESS_AI_URL` | address of Paperless-AI in your browser, for single sign-on |
| `NODE_EXTRA_CA_CERTS` | own CA for Paperless-ngx or the AI server, e.g. `/ssl/my-ca.pem` |
| `PAPERLESS_AI_EXPORT_DIR` | allow exports to a folder outside `/data` |
| `BACKUP_DIR` | folder for the backups of Paperless-AI |
| `PAPERLESS_AI_RESET_2FA` | user name: turn off two-factor authentication at the next start |

## Network

| Port | Use |
| --- | --- |
| `3000` | web interface and API (mobile apps, MCP, webhooks); change or turn it off in *Network* of the app |

Other apps reach Paperless-AI at `http://db2169f1-paperless-ai:3000`
(the log shows the exact address).

**Ingress** (opening Paperless-AI in the sidebar) is not supported:
Paperless-AI cannot run below a sub-path yet. Use **Open Web UI** or a
reverse proxy. Behind a reverse proxy, set `TRUST_PROXY` (see above).

## Backups

The app is part of the Home Assistant backups. It is stopped while the
backup runs (*cold* backup), because the SQLite databases are only
consistent while they are closed. Downloaded models, caches and the backups
of Paperless-AI in `/data/backups/archive` are left out; models are
downloaded again when needed.

With Paperless-ngx, the documents stay in Paperless-ngx: back that app up as
well (including *Share*, where it keeps the documents).

## Hardware

- `amd64` and `aarch64` (Raspberry Pi 4/5 with 64-bit OS, Home Assistant
  Green/Yellow). OCR and local embeddings run on the CPU.
- OCR needs memory: about 1 GB with the quality *Balanced*, about 3 GB with
  *Accurate*. On devices with little RAM, use *Fast*, a
  [vision model][ocr] on another computer, or leave OCR to Paperless-ngx.
- The NVIDIA/CUDA image of Paperless-AI is not available as an app.

## Troubleshooting

- **Setup code**: when credentials come from environment variables before the
  first account exists, the wizard asks for a setup code. It is in the log of
  the app.
- **Cannot reach Paperless-ngx (HTTP 400)**: see
  [Allow the host name](#3-allow-the-host-name-paperless-ngx-35-and-newer).
- **Cannot reach Paperless-ngx (connection refused / timeout)**: is the
  Paperless-ngx app running? Use the internal URL with port `8000`, not the
  direct access port of the app.
- **Lost the second factor**: `env_vars` →
  `PAPERLESS_AI_RESET_2FA` = your user name, restart, remove it again.
- **More details**: set `log_level` to `debug`.

## Support

- Problems with the app: [issues of this repository][issues]
- Problems with Paperless-AI itself: [Paperless-AI issues][upstream-issues]
  and the [Paperless-AI documentation][upstream-docs]

[repository-badge]: https://my.home-assistant.io/badges/supervisor_store.svg
[repository]: https://my.home-assistant.io/redirect/supervisor_store/?repository_url=https%3A%2F%2Fgithub.com%2Fromulus-ai%2Fpaperless-ai-home-assistant
[paperless-app]: https://github.com/BenoitAnastay/home-assistant-addons-repository
[configuration]: https://github.com/clusterzx/paperless-ai/blob/main/docs/guide/configuration.md
[ocr]: https://github.com/clusterzx/paperless-ai/blob/main/docs/guide/ocr.md
[issues]: https://github.com/romulus-ai/paperless-ai-home-assistant/issues
[upstream-issues]: https://github.com/clusterzx/paperless-ai/issues
[upstream-docs]: https://github.com/clusterzx/paperless-ai/tree/main/docs/guide
