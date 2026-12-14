# Changelog

## 4.10.0

- Update Paperless-AI to [4.10.0](https://github.com/clusterzx/paperless-ai/releases/tag/v4.10.0)

Paperless-AI 4.10.0 | Filters on top, tile sizes, bold & high contrast, app sign-in with SSO, vision OCR for rate-limited services

### Security
Access checks were tightened after a responsible report (released here for the first time, as 4.9.5 was not published on its own). **Please update.**
- Editing documents needs the editor role of the library; a viewer could change documents through the edit endpoints.
- An API key without the permission *Manage labels* can no longer create new tags, correspondents or types while editing a document.
- The stored password or OAuth token of a mail account is only sent to the same server; the connection test needs a signed-in user.
- Hiding or showing dates in the calendar needs the editor role of the library, and the live updates only tell users about documents of libraries they can read.

### New
- **Filters on top**: two buttons next to the sorting put the filters of the document list on top, as a row of dropdowns like in Paperless-ngx (search from 9 entries, counts, several at once), and the list gets the full width. Thanks to @sep2li (#1113)
- **Tile sizes**: S / M / L in the grid view. Small tiles show only title and date, large ones also the document type and the tags. Thanks to @sep2li (#1114)
- **The document list remembers** the place of the filters, the tile size and whether it shows a list or tiles (in the browser). A view in the address, e.g. of a saved view, still comes first.
- **Foldable sidebar**: the button next to the logo folds the sidebar to its icons for more room.
- **Tags in colour**: filled chips in the colour of the tag (from Paperless-ngx or *Tags & metadata*, else one picked by the name), with black or white text, whichever reads better. The **correspondent** stands in bold in the accent colour, before the title on the tiles as in Paperless-ngx. **Delete, remove and revoke are red** everywhere, and selected documents get a clear accent frame.
- **Bold & high contrast**: a new style in the account menu, light and dark. Clearly separated areas, stronger borders and shadows, text of at least 7:1 (WCAG AAA), buttons and toggles in the accent colour, and in the dark theme inverted document thumbnails as in Paperless-ngx. It is kept with your account, so it follows you to every device. Thanks to @sep2li (#1116)
- **Backups**: the backup page warns when the backup folder lies on the volume of the data or is not mounted at all, and shows the line to add to `docker-compose.yml` for Linux and Windows. Every backup file can be downloaded, e.g. to keep a copy on your computer before an update. Thanks to @sep2li (#1115)
- **Sign in apps with single sign-on**: native apps can sign in through your identity provider in the system browser and get a personal API key, also with the password login switched off. Allow the app's address under *Settings → Sign-in → Apps that may sign in with single sign-on* (`OIDC_APP_REDIRECT_URIS`); nothing changes at the provider. Thanks to @xXRoxXeRXx (#1117)
- **Vision OCR with rate-limited services** (e.g. free tiers of Gemini): a refused page (429, overloaded) is sent again after the wait the service names, the following pages slow down by themselves, and *Settings → OCR → Time between pages* (`OCR_VISION_PAGE_DELAY`) keeps a fixed minimum. Pages already read are kept, so a new attempt only sends the missing ones, and a document waits in the queue instead of failing when the service keeps refusing. Thanks to @larrysweb (#1118)

### Fixed
- **Gemini's per-minute limit counted as a used-up quota**: Gemini answers it with "You exceeded your current quota … Please retry in 34s", and OCR and AI analysis failed instead of waiting. Processing now pauses and continues.

### Docs
- Search and metadata guide: filters and views, tag colours, *Bold & high contrast*, the foldable sidebar.
- Backup guide: folder warning, download, Docker Desktop for Windows.
- Single sign-on guide: new section *Apps* with setup, flow and endpoints for app developers.
- OCR guide: rate limits, time between pages, resuming documents.

### Upgrade
Nothing to do: the database gets one more column at the first start. Tag colours, the correspondent in the accent colour and the red delete buttons apply to everyone; *Bold & high contrast* stays off until you switch it on (or your system asks for more contrast).

## 4.9.4

- First release of the app, with [Paperless-AI 4.9.4](https://github.com/clusterzx/paperless-ai/releases/tag/v4.9.4)
- Finds the Paperless-ngx app and suggests its address in the setup wizard
- Checks whether Paperless-ngx accepts the internal host name and explains the fix in the log
- Options for the log level and any environment variable of Paperless-AI
- Data in the app folder, part of the Home Assistant backups (without downloaded models)
