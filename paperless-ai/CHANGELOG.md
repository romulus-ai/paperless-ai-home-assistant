# Changelog

## 4.13.3

- Update Paperless-AI to [4.13.3](https://github.com/clusterzx/paperless-ai/releases/tag/v4.13.3)

A small bug fix release. **If you use the built-in archive with automatic processing switched off, please read "Upgrading" below.**

### Fixed: built-in archive
- **New documents follow the rules of the automatic processing.** They went to the AI on arrival, even with *Process new documents automatically* off, without a trigger tag, or with an exclude tag. Now these settings apply to uploads, the watch folder, e-mail and new versions as well. Thanks to @sep2li (#1213)
  - Documents that are held back are still stored and read by the built-in OCR, so the search finds them. A vision model is not used for that, because it is an AI as well.
  - *Scan now* on the dashboard analyses the documents that wait. Asking for a single document and the *Analyse with a prompt* action of a workflow always work.
- **Watch folder**: one file that cannot be read no longer holds up all the others. Thanks to @sep2li for the report and @kr1shhna for the fix (#1209, #1212)

### Fixed: moving from Paperless-ngx
- **Custom fields and storage paths are no longer lost** when Paperless-ngx cannot list them, for example during a server error or without the permission. The import or sync now stops with a message, and what was imported before stays. Thanks to @sep2li for the report and @kr1shhna for the fix (#1210, #1211)

### New logo
- Paperless-AI has a new logo. It takes the accent color of your theme, and its face shows what is going on.

### Upgrading
- **Built-in archive with *Process new documents automatically* off:** new documents are no longer analysed on arrival. If you want them analysed, switch it on in *Settings → Processing & fields*, or use *Scan now*.
- **Exclude tags and *Only process documents with specific tags*** now also apply to new documents in the built-in archive.
- Otherwise there is nothing to do.

## 4.13.2

- Update Paperless-AI to [4.13.2](https://github.com/clusterzx/paperless-ai/releases/tag/v4.13.2)

A bug fix release for search, AI answers, backups, import, export and the move from Paperless-ngx. **If you use the built-in archive or are about to move to it, please update first.**

### New: search inside of words
- `rechnung` now also finds "Stromrechnung" and "Abrechnung": in Documents, in the document pickers of the workflow test and the playground, over MCP and the API of the built-in archive. This works for words of five letters or more. With four letters it works at the end of a word: `haus` finds "Krankenhaus".
- Quotes find only the word itself: `"rechnung"`.
- Documents with all words in the title are now listed first.

### New: previous and next document
- A document opened from the list shows its place in it ("3 of 47"), with arrows to the previous and the next one. The arrow keys ← and → do the same. Search, filters and order are those of the list, the open tab stays, and unsaved changes are asked about first. Thanks to @Jenso-DE (#1195)

### New: PDFs on phones and tablets
- The document page shows all pages of a PDF there, with zoom. Before, many phones showed nothing and iPhones only the first page. Thanks to @ronschaeffer (#1201)

### Fixed: search
- **Search with a filter shows all matches**: with many hits, matching documents were missing as soon as a filter was set, in Documents and in *Ask your archive*. Thanks to @sep2li (#1185)
- **Quotes and short names**: `"Example Ltd"`, `A&B` or `E.ON` are found as typed, and `-"two words"` leaves out only documents with exactly these words next to each other. Thanks to @sep2li (#1186)
- **Search while typing**: documents no longer disappear until a word is typed to its end. Thanks to @Bl4DEx (#1189)

### Fixed: AI answers that were cut off
- **Workflows** no longer write half a value into a field when the answer of the AI was cut off. They ask once more with more room, and otherwise the step fails with a message. Thanks to @Podwarden (#1198)
- **Chat** says when an answer stopped at the output limit. Over MCP and the API there is a `truncated` field for it. Thanks to @Podwarden (#1198)
- **Token statistics** also count failed analyses and the pages read by a vision model, so the numbers can go up after the update. Thanks to @Podwarden (#1198)
- **Prompt caching**: existing tags, correspondents and types are sent in a fixed order, so providers can reuse more of the prompt. Thanks to @Podwarden (#1198)

### Fixed: backups
- **A full or read-only backup folder** gives a clear message. Before, the backup could hang or stop the whole server. Thanks to @sep2li (#1187)
- **A damaged database is noticed**: a backup of it is refused, the administrators are told, and older backups stay. Thanks to @sep2li for the report and @UnknownObject777 for the fix (#1188, #1191)
- **Going back to an older backup** no longer costs a newer one. Backups that are newer than the restored one stay for 30 days. Before, the newest backup of the day could be deleted 5 minutes after the restart. Thanks to @sep2li (#1193)
- **Two instances with the same backup folder** no longer write into the same file. Thanks to @sep2li (#1193)
- **An interrupted restore** continues at the next start. Before, Paperless-AI could come up with an empty archive.

### Fixed: moving from Paperless-ngx
- **Nothing is left behind unnoticed**: you could switch to the built-in archive although an interrupted import was not complete. Now every document has to be imported. If some cannot be, you see how many and decide.
- **Notes** got lost when the import was paused or the server restarted. They are now stored together with their document.
- **After a restart** a running import goes on by itself. On a full disk, or when Paperless-ngx does not answer, it stops and tells you why.
- **Sync**: when Paperless-ngx suddenly lists almost no documents, they are no longer moved to the trash.

### Fixed: import, export, trash
- **Export for Paperless-ngx** can be imported into Paperless-ngx 3 again. It now contains the notes, and lists missing or damaged files instead of stopping at the first one.
- **Scanned stacks split by barcodes** are complete, also when the import was interrupted.
- **Full disk**: files stay in the watch folder and are stored later, instead of ending up in `.failed`.
- **E-mail**: one message that cannot be stored no longer blocks the ones after it.
- **Emptying a large trash** needs far less memory (0.3 instead of 3.2 GB in our test).
- **A damaged search index** of *Ask your archive* no longer prevents the start. It is built again.

### Fixed: workflows
- **Testing a workflow** really asks the AI and shows what would change. Thanks to @Bl4DEx (#1190)

### Fixed: other
- **Copy buttons** also work when Paperless-AI is opened over plain HTTP. Thanks to @Jenso-DE (#1200)
- **Docker image**: npm, npx, yarn and corepack are no longer part of it. Paperless-AI never used them there, and security scanners reported old packages bundled with npm. Thanks to @mmattes (#1203)
- **Dependencies**: `minimatch` 11.0.31, which fixes a known vulnerability. Paperless-AI uses it only with a fixed pattern of its own.

### Upgrading
- Nothing to do. The database is updated at the first start, which takes a moment longer than usual for a large archive (0.6 s with 50,000 documents in our test).
- **Did you move from Paperless-ngx and pause the import, or restart during it?** Open the assistant in *Settings → Archive & connection* while Paperless-ngx still exists (*Move to built-in archive*, after the switch *Import from Paperless-ngx*). *Continue* or *Sync* brings in documents that are missing, also after the switch. Missing notes are only added by a *Sync* before the switch.
- **Exports for Paperless-ngx 3** made with an earlier version: please export again.
- **Your own image or command** based on this one: it can no longer call npm or yarn in the container. Commands of Paperless-AI run with `node dist/server/cli.js ...`.
- **For scripts**: `migrate cutover` stops when documents could not be imported. `--leave-failed` switches without them.

## 4.13.1

- Update Paperless-AI to [4.13.1](https://github.com/clusterzx/paperless-ai/releases/tag/v4.13.1)

Two fixes for backups of the built-in archive. If you use it, please update before you restore a backup.

### Fixed
- **One damaged file no longer makes a backup useless**: a file damaged on the disk was backed up without a warning, and the restore then refused the whole backup. Now a backup checks every file and tells the administrators which documents are affected, in the app, by e-mail and by webhook. The last backup without damaged files is kept while newer ones have some. A restore leaves damaged files out, lists their documents and brings back everything else, **also from backups you already have**. Thanks to @sep2li for the report (#1180, #1183)
- **Going back to an older backup keeps the files of newer documents**: the first maintenance after the restart deleted the files of all documents added since that backup, so there was no way back from the wrong backup. Files the database does not know are now put aside for 30 days and come back by themselves when the previous database is put back. Thanks to @sep2li (#1181)
- **Two instances with the same storage folder**: an empty test instance on the folder of the real one deleted its files. Now files stay where they are when more than half of them are unknown, and the log says so. Still, give every instance a storage folder of its own. (#1181)

### New
- **Repair a damaged document**: upload its original file again. It replaces the damaged copy, and no second document is made.
- **Help** in the account menu and in Ctrl+K opens the guides of your installed version. Thanks to @sep2li for the idea (#1182)
- **A new logo**, and a note that Paperless-AI is an independent project, not affiliated with Paperless-ngx.

### Upgrading
- Nothing to do, there are no database migrations.
- Files that were already deleted after an earlier restore do not come back with the update. They are in backups made while their documents were in the archive.
- **For scripts**: the webhook for failed backups also gets `backup.damaged` when a backup finds damaged or missing files.

More in the guide: [Damaged files](https://github.com/clusterzx/paperless-ai/blob/main/docs/guide/backup.md#damaged-files) and [After a restore](https://github.com/clusterzx/paperless-ai/blob/main/docs/guide/backup.md#after-a-restore).

## 4.12.0

- Update Paperless-AI to [4.12.0](https://github.com/clusterzx/paperless-ai/releases/tag/v4.12.0)

### New
- **Workflows on a canvas**: workflows are now built like in a node editor. Steps are nodes on a canvas, joined by connections from their outputs; "+" on a free output adds the next step, a click on a step opens its settings at the side, and a test with a document shows on every step whether it ran and what it returned. Workflows built as a list open on the canvas and run as before.
- **New workflow steps**: send an HTTP request (any API, its response is available to the later steps), run code (JavaScript in a sandbox without network or files), set variables, if/else on any value, branch by value, for each element of a list, wait (minutes up to 30 days, or until a date; also across restarts; a waiting run can be stopped in the run log) and start another workflow. Values of the document, the trigger and earlier steps go anywhere as placeholders, e.g. `{{document.title}}` or `{{nodes.lookup.body.items[0].name}}`. A step that fails can continue on its error path.
- **New workflow triggers**: OCR finished (improved, kept, failed), analysis failed, an incoming webhook (`/api/hooks/workflows/<token>`) and started by another workflow. So a webhook after OCR, for example, is one trigger and one HTTP request. Thanks to @larrysweb (#1135)
- **Credentials for workflows**: *Settings → Notifications → Workflows: credentials* keeps tokens and passwords encrypted. HTTP requests name them; they are added on the server only and never shown again, not in the editor, a test or the run log.
- **Workflow templates**: seven ready-made workflows on the workflows page, e.g. a webhook after OCR, a due date reminder with a wait, an ERP lookup with an error path, tags from another system with for each.
- **Ask your archive with a model of its own**: *Settings → Ask your archive → Separate AI provider for the chat* gives the chat and the chat about one document their own provider and model, with all the AI settings. A fast, inexpensive model can process the documents while a stronger one answers the questions. Environment: `RAG_CHAT_LLM_ENABLED` and the other `RAG_CHAT_*` variables. Thanks to @TobiasB71 for the pull request (#1141, #1145)
- **Chat instructions**: *Settings → Ask your archive → Chat instructions* (`RAG_CHAT_INSTRUCTIONS`) adds your own rules to the chat, e.g. "Never give an estimated amount: say that you cannot find it". They come after the built-in rules and take precedence for language, tone and format; the citations [1], [2] and today's date always stay. The settings show the built-in rules they add to. Thanks to @rcspam (#1140)
- **Tiles with a role per size**: S to scan many documents, M for every day, L to check a document. The page count is a badge on the thumbnail, S and M show most of the first page and offer Details, Preview and Download when pointed at, and the status shows only when a document needs a look. Thanks to @sep2li (#1127)
- **Large tiles to check a document without opening it**: the passage that matched a search, with the match highlighted; one line of chips for custom fields, storage path, day added and notes; in the built-in archive, arrows on the thumbnail turn the pages. Thanks to @sep2li (#1128)
- **Merge duplicates in one go**: on the *Possible duplicates* card of tags, correspondents and document types, tick the suggestions (or *Select all* and untick the few you disagree with) and choose *Merge selected*. A dialog lists every planned merge before anything changes, a group that fails does not stop the others, and *Not the same* works for the selection too. Afterwards a report lists per group the merged names, the target, the documents changed and a link to them; it stays for a week. Thanks to @sep2li (#1143)
- **Exclude tags**: a second click on a tag in the filter shows the documents without it, a third one takes the tag out of the filter. Excluded tags are struck through in red.

### Fixed
- **Vietnamese Word documents** (built-in archive with the Office converter): tone marks were stored apart from their letters ("ngh ... ệ" instead of "nghệ") when LibreOffice took them from a fallback font, so search, title and tags were built on broken words. The text of `.docx`, `.doc`, `.odt` and `.rtf` now comes from LibreOffice itself, with headers, footers, text boxes and footnotes; the PDF stays as it was. Thanks to @hqtrung for the analysis and @daichunghy for the first fix (#1111, #1112)
- **MCP tools and custom fields**: `list_labels`, `search_documents` and `get_document` failed with "Cannot read properties of null (reading 'id')" when a custom field in Paperless-ngx held `[null]` as its options. Broken options are dropped when the fields are loaded, also in the built-in archive and the migration. Thanks to @svewag (#1144)
- **Document filters**: excluding tags so that no document of a library matched made the Library section vanish and the filters jump. The sections stay now and show 0 or "None in these documents".

### Upgrading
- **Only administrators build workflows now.** HTTP requests and code can reach other systems, so building and changing workflows needs the administrator role. Library workflows that owners built before keep running.
- **Testing a saved workflow** needs the right to run it by hand (administrators, owners and editors of its library): a test runs its code and sends its read requests with the stored credentials.
- **HTTP requests of workflows** reach the internet by default, not the local network. *Settings → Notifications → Workflows: network access* (`PAPERLESS_AI_WORKFLOW_HTTP_ACCESS`: `public`, `private`, `all`, `off`; `PAPERLESS_AI_WORKFLOW_HTTP_ALLOWED_HOSTS`) changes that. Link-local and reserved addresses, such as cloud metadata services, are never reachable.
- The database gets new fields for workflow graphs and waiting runs; the migration runs by itself at the start.
- Word documents already in the archive keep their text; to read one again, upload it as a new version.

## 4.11.0

- Update Paperless-AI to [4.11.0](https://github.com/clusterzx/paperless-ai/releases/tag/v4.11.0)

### New
- **Tiles like the cards of Paperless-ngx**: correspondent (in full, bold) and title in one block, long words hyphenated, the tags below the title. Tiles M and L also show the document type, the date with the processing status and the pages, and at the bottom Details, Preview and Download. A click on the correspondent, the type or a tag filters the list by it, on the tiles and in the list view. Thanks to @sep2li (#1120)
- **Backups kept per day, week, month and year**: *Settings → Backup → Backups kept* keeps the newest backup of each of the last n days, weeks, months and years, e.g. 7 / 4 / 12 / 2. The newest backup is always kept, and the list shows why each backup is kept and the total size. Environment: `BACKUP_KEEP_DAILY`, `BACKUP_KEEP_WEEKLY`, `BACKUP_KEEP_MONTHLY`, `BACKUP_KEEP_YEARLY`. Thanks to @sep2li (#1121)
- **Storage path for several documents** (built-in archive): *Storage path* in the selection bar of the document list, and `edit.storagePath` in `POST /api/documents/bulk` for apps and scripts. Every change can be undone in the activity of the document. Thanks to @xXRoxXeRXx (#1122)
- **OCR page: sort and filter in the column headers**: *Title* sorts by title, document date or pages and filters by correspondent, type and tag; *Text quality* by score and a score range; *OCR* by the date of the run, the improvement, confidence, characters or duration, and filters by result (text replaced, original kept, failed …), confidence, OCR model, device and searchable PDF. Active filters show as chips, the tabs count only matching documents, and everything is remembered in the browser. *Select all N* runs OCR for the whole filtered list, e.g. all documents whose original was kept, again with another model. Each new OCR result stores the model that read it. Thanks to @sep2li (#1124)

### Fixed
- **Shared tags, correspondents and types**: the log names the owner Paperless-ngx reports for every object Paperless-AI creates, and if *Share created tags, correspondents and types* is on and Paperless-ngx sets an owner anyway, Paperless-AI removes it and logs a warning. Thanks to @jensschaerer (#1123)
- **History filter with long correspondent names**: names from entries imported from 3.x (several shops in one PDF, over 500 characters) were refused with "expected string to have <=200 characters". They work now, and long names are shortened in the dropdown. Thanks to @sep2li (#1125)
- **Storage paths**: changes of the storage path can be undone, the activity names the storage path instead of its id, and a storage path sent together with a move to another library is no longer dropped.
- **Folder view settings**: the placeholders in the help of the template no longer break in the middle.

### Docs
- OCR guide: new section *The OCR page*.
- API guide: bulk edit (`POST /api/documents/bulk`).
- Backup guide: retention per period.
- Configuration: `BACKUP_KEEP_*`, the owner check of `SHARE_CREATED_OBJECTS`.

### Upgrade
Nothing to do: the database gets new columns at the first start. The first visit of the OCR page checks the text quality again, which fills in correspondent, type and tags for the filters. Backups: nothing changes until you set weekly, monthly or yearly backups (7 daily backups as before).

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
