# Crazy Diamond browser extension

Sends downloads, videos and links from Firefox and Chromium browsers (Chrome, Chromium, Edge, Brave,
Vivaldi, Opera) to [Crazy Diamond](https://github.com/sxdot/crazy-diamond). A fork of the Prism
Download Manager extension that works with Crazy Diamond only: it has its own ID and its own bridge to
the app, so it can sit next to Prism's extension without either reaching the other's app.

* Click a download link and Crazy Diamond takes it. Hold **Alt** to let the browser keep it.
* A **Download** button on videos, with a choice of quality.
* Right-click menu: this link, the selection, or all links, images or videos on the page.
* The toolbar popup lists the video and audio found on the page.

## When Crazy Diamond isn't running

**Start automatically** (in the popup and in the options, on by default) starts Crazy Diamond in the tray
when you send it something. With it off, downloads stay in the browser until you start the app. The
**Start Crazy Diamond** button works either way.

## Install

1. Use Crazy Diamond 1.3.4 or later. Open it, go to **Settings › Browser** and click
   **Connect browsers**.
2. **Chromium browsers:** unzip `crazy-diamond-chromium.zip` from the
   [latest release](https://github.com/sxdot/crazy-diamond-extension/releases/latest) into a folder that stays. On the extensions page
   turn on **Developer mode**, click **Load unpacked** and pick that folder.
3. **Firefox 140 or later:** open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and
   pick `crazy-diamond-firefox.zip`. Firefox removes it again when it closes: regular Firefox only keeps
   add-ons that Mozilla has signed. Developer Edition, Nightly and ESR can keep it with
   `xpinstall.signatures.required` set to `false` in `about:config`.

Other download manager extensions compete for the same downloads, so turn them off.

## Build

```
npm ci
npm run build       # build/chromium, build/firefox and a zip of each
npm run typecheck
npm test
npm run e2e         # real Chromium and prism-native-host (PRISM_HOST_EXE=<path>), with a mock app
```

| | Chromium | Firefox |
|---|---|---|
| ID | `bnolndildobihgbpjfdmddgjnpfainhp` | `crazy-diamond@sxdot.github.io` |

Both use the native messaging host `io.github.sxdot.crazy_diamond`. The messages are described in
[PROTOCOL.md](PROTOCOL.md).

## Privacy

A download's address, the page it came from, the browser's user agent and that site's cookies go only to
Crazy Diamond on your own computer. There is no server and no tracking.

## License

MIT, see [LICENSE](LICENSE). Based on the extension of
[Prism Download Manager](https://github.com/FortoGraphy/prism-download-manager) by Jan Sechovec and the Prism
contributors.
