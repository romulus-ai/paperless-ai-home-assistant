# Home Assistant App: Paperless-AI

![Supports aarch64 Architecture][aarch64-shield]
![Supports amd64 Architecture][amd64-shield]

AI tagging, OCR and chat with your documents for Paperless-ngx.

[Paperless-AI](https://github.com/clusterzx/paperless-ai) fills in title, tags,
correspondent, document type, date and custom fields of your documents and
lets you ask questions about your whole archive, with answers that cite their
sources. It works with OpenAI, Anthropic, Azure OpenAI, Ollama (fully local)
and every OpenAI-compatible API.

- Works with the **Paperless-ngx app** on the same Home Assistant: the app
  finds it and fills in its address in the setup wizard
- Runs the official Paperless-AI image, unchanged
- Data in the app folder, part of the Home Assistant backups
- Watch folders, exports and backups in `/share` or `/media`

See the **Documentation** tab for the setup.

[aarch64-shield]: https://img.shields.io/badge/aarch64-yes-green.svg
[amd64-shield]: https://img.shields.io/badge/amd64-yes-green.svg
