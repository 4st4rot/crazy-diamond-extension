# Protocol (v1) — what the app implements

Transport: extension ⇄ `prism-native-host` (native messaging) ⇄ app
`POST http://127.0.0.1:<port>/v1/message` (`Authorization: Bearer <token>`, JSON body = the
extension's message verbatim). `GET /v1/health` (same auth) → `200 {"ok":true,"version":"x.y.z"}`.
Host details, in the Crazy Diamond repository (crazy-diamond-ipc.json, launch, error codes): `crates/prism-native-host/README.md`.

**Envelope** (every request): `id` (string, e.g. `"k4fqpc-13"`), `type`, optional
`noLaunch: true` (a hint for the host — "don't start the app for this"; the app can ignore it).
**Every reply** is HTTP 200 + a JSON object: `{"ok": true, ...}` or
`{"ok": false, "error": {"code": "<snake_case>", "message": "<human text>"}}`. The host adds
`id`. Replies must be < 1 MiB. **Answer immediately** — never block on a dialog: `download`,
`batch` and `video` hold the user's click (a captured browser download is paused until the reply);
show UI asynchronously after replying.

Extension timeouts: `hello` 4 s, `status` 2.5 s, `download`/`batch`/`video`/`open` 5 s when the
app is known to be up, 12 s otherwise (lets the host launch it), `probeVideo` 60 s.

### `hello`
Sent on worker start, browser start, install, every minute (all with `noLaunch: true`) and on
*Sync from Crazy Diamond* (without `noLaunch`).
```json
{ "id": "…", "type": "hello", "noLaunch": true, "protocol": 1, "version": "1.0.0",
  "browser": "chrome|edge|brave|opera|vivaldi|chromium|firefox", "userAgent": "Mozilla/5.0 …",
  "installType": "development|normal|admin|…" }
```
`installType` (since 1.0.7) is `management.getSelf().installType`: the app reminds about an older
extension only when the browser doesn't update it by itself (not for `normal` / `admin`).
Reply:
```json
{ "ok": true, "app": { "name": "Crazy Diamond", "version": "1.0.0" }, "protocol": 1,
  "settings": {
    "captureEnabled": true,
    "extensions": ["ZIP", "ISO", "R0*", "…"],
    "mimeTypes": ["video/", "audio/", "application/octet-stream", "application/x-", "…"],
    "minSize": 0,
    "excludedSites": ["example.com", "*.bank.com", "https://x.com/dl/*"],
    "bypassKey": "alt",
    "showVideoButton": true,
    "videoSites": ["youtube.com", "vimeo.com", "…"] } }
```
All `settings` fields are optional (missing → extension defaults, see `src/shared/settings.ts`).
`extensions`: upper-case, no dot, `*`/`?` wildcards. `mimeTypes`: entries ending in `/`, `-` or
`*` are prefixes, others exact. `minSize`: bytes, 0 = none. `excludedSites`: `host` (incl.
subdomains), `*.host`, or a URL glob. `bypassKey`: `alt|shift|ctrl|meta|none`. The extension
applies app settings unless the user saved local overrides in Options (*Sync from Crazy Diamond* reverts
to the app's).

### `download`
```json
{ "id": "…", "type": "download",
  "url": "https://host/dl?id=1",            // original request URL (before redirects)
  "finalUrl": "https://cdn/file.zip",       // only when different from url
  "referrer": "https://host/page",          // Referer header the browser sent
  "pageUrl": "https://host/page",           // top-level page
  "filename": "file.zip",                   // browser's suggested name (Content-Disposition aware)
  "fileSize": 2097152,                      // bytes, omitted when unknown
  "mime": "application/zip",
  "method": "GET",
  "headers": { "Origin": "https://host" },  // optional extra headers to replay
  "cookies": "session=abc; theme=dark",     // Cookie header for url ('' if none)
  "finalUrlCookies": "cdn_token=…",         // only when finalUrl is on another origin
  "userAgent": "Mozilla/5.0 …",
  "incognito": false,
  "source": "capture" }                     // "capture" (intercepted) | "contextMenu" (Download with Crazy Diamond)
```
Reply: `{ "ok": true, "accepted": true, "downloadId": "…" }`. `accepted: false` → for
`capture` the browser keeps the download itself. Any error → also fail-open.

### `batch`
"Download all links / images / videos / selection links" (context menu or popup).
```json
{ "id": "…", "type": "batch", "pageUrl": "https://host/page", "title": "Page title",
  "kind": "links|images|videos|selection",
  "items": [ { "url": "https://host/a.zip", "referrer": "https://host/page",
               "kind": "link|image|video|audio", "filename": "a.zip",
               "text": "link text / alt text", "cookies": "session=abc" } ],
  "userAgent": "…", "incognito": false }
```
Items are de-duplicated, http(s)/ftp only, collected from all frames (`selection`: only the
clicked frame; includes plain-text URLs in the selection). `filename`/`text` are optional.
Expected UX: a selection dialog with filters. Reply: `{ "ok": true, "accepted": true, "count": 12 }`.

### `probeVideo`
Sent when the video button's menu opens on a `videoSites` page (also embedded players in
iframes — then `pageUrl` is the iframe URL, e.g. `https://www.youtube.com/embed/ID`).
```json
{ "id": "…", "type": "probeVideo", "pageUrl": "https://www.youtube.com/watch?v=…",
  "cookies": "…", "userAgent": "…" }
```
Reply (formats shown in this order; `kind: "audio"` is grouped under *Audio only*, everything
else under *Video*; `label` is displayed verbatim, `note` as a second line):
```json
{ "ok": true, "title": "Video title", "thumbnail": "https://…", "duration": 213,
  "formats": [
    { "id": "137+140", "label": "1080p60 · MP4 · 145 MB", "kind": "video", "ext": "mp4", "height": 1080, "fps": 60, "size": 152043520 },
    { "id": "22", "label": "720p · MP4 · 61 MB", "kind": "muxed", "ext": "mp4", "height": 720 },
    { "id": "140", "label": "Audio · M4A · 4 MB", "kind": "audio", "ext": "m4a", "size": 4194304, "note": "AAC 128k" } ] }
```
`ok: false` or an empty list → the menu falls back to sniffed streams and shows the message.

### `video`
Sent when the user picks an entry in the video-button menu or clicks *Download* on a popup media
item. Two shapes:
```json
// a probeVideo format was chosen (cookies are for pageUrl)
{ "id": "…", "type": "video", "pageUrl": "https://www.youtube.com/watch?v=…", "title": "Video title",
  "formatId": "137+140", "formatLabel": "1080p60 · MP4 · 145 MB", "streams": [],
  "cookies": "…", "userAgent": "…", "incognito": false }

// a sniffed stream was chosen (cookies are for the stream URL)
{ "id": "…", "type": "video", "pageUrl": "https://site/page", "title": "Page title",
  "streams": [ { "url": "https://cdn/master.m3u8", "kind": "hls|dash|direct",
                 "mime": "application/vnd.apple.mpegurl", "size": 307200, "quality": "1080p",
                 "headers": { "Referer": "https://site/page", "Origin": "https://site" } } ],
  "cookies": "…", "userAgent": "…", "incognito": false }
```
`size`, `quality`, `mime`, `headers` are optional. `kind: "direct"` is a progressive file
(treat like a download with those headers). Reply: `{ "ok": true, "accepted": true }`.

### `status`
Popup open / *Retry*: `{ "id": "…", "type": "status", "noLaunch": true }` →
`{ "ok": true, "app": { "name": "Crazy Diamond", "version": "1.0.0" }, "captureEnabled": true }`.

### `open`
Popup *Open Crazy Diamond* / *Start Crazy Diamond* (the host launches the app if needed):
`{ "id": "…", "type": "open", "page": "main|browserIntegration|settings" }` → `{ "ok": true }`
(bring the main window to front, optionally on that page).

### Errors the extension understands
App/host codes are shown to the user; these drive the connection indicator:
`host_missing`/`host_forbidden` (native host not registered → "Repair" hint),
`app_not_running`, `app_unreachable`, `timeout`, `host_exited`, `disconnected`, `unauthorized`, `wrong_app`
(→ "Crazy Diamond isn't reachable"). Any other `ok:false` code means the app is up but refused the request.
