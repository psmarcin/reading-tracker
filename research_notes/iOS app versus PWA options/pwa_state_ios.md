# iOS home-screen web app (PWA) capabilities, state as of December 2026

Versions (checked): current iOS is 27.2.1 (9 Nov 2026); iOS 27.0 shipped 14 Sep 2026, 27.2 on 26 Oct 2026 with Safari 27.2 ([Apple security releases](https://support.apple.com/en-us/100100)). Safari 27.0 was announced on the WebKit blog as released 17 Sep 2026 ([WebKit 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/)); Apple lists iOS 27 on 14 Sep (small conflict, 3 days; irrelevant here). Safari 27.1 (23 Oct 2026) was an iPhone Duo-only release ([WebKit 27.1](https://webkit.org/blog/17867/webkit-features-for-safari-27-1/)). iOS 26 still gets security updates (26.7.3). iOS 27.3 is in beta (per press; unverified). Method note: WebFetch returned summaries of pages, not raw text; quotes below are as relayed. MDN compat tables did not render, so MDN browser-compat-data JSON from GitHub was used as a secondary source. Almost nothing in the Safari 27.0 / 27.1 / 27.2 WebKit posts concerns home-screen web apps; the big web-app changes are iOS 16.4, 17.x, 18.4, 26.0.

Abbreviations in the "Classification" bullets: N = only native code; W = wrapper through a plugin; P = PWA can already do it. Effort S/M/L for a solo web dev who knows a little Swift. "Paid" = paid Apple Developer Program required. Plugin names are from my background knowledge and were NOT checked against capacitorjs.com in this pass: **unverified**.

## 1. Web Push, Declarative Web Push, and scheduling a notification with no server

### Takeaway
Web Push works only for Home Screen web apps (iOS 16.4+), needs a user tap to ask permission and a push server you control (APNs is used underneath, no Apple Developer membership needed). Declarative Web Push (iOS 18.4+) removes the service worker from the display path but still needs a server to send the push. I found no way for a web app on iOS to schedule a purely local notification (no Notification Triggers, no background sync).

### Cited Findings
- Web Push shipped for Home Screen web apps in iOS/iPadOS 16.4; it uses Push API, Notifications API and Service Workers; not available in Safari tabs (as of that post); the site needs a manifest with display standalone/fullscreen (for the 16.4 era) — [WebKit: Web Push for Web Apps on iOS and iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Permission can be requested only in response to direct user interaction (e.g. tapping a subscribe button) — [same post](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Uses Apple Push Notification service; no Apple Developer Program membership needed; allow `*.push.apple.com` if you restrict endpoints — [same post](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Notifications integrate with Focus; permissions managed per web app in Settings > Notifications — [same post](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Every push event must result in a user-visible notification; a badge update alone does not satisfy that — [WebKit: Badging for Home Screen Web Apps](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/)
- Declarative Web Push: available on iOS/iPadOS 18.4 for Home Screen web apps; Safari 18.5 on macOS — [WebKit Features in Safari 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/), [WWDC25 session 235](https://developer.apple.com/videos/play/wwdc2025/235/)
- Declarative push: JSON payload with `"web_push": 8030` and a valid notification (at least title and a navigate URL) is displayed by the browser with no service worker running your code; JS is needed only to subscribe; "mutable": true lets a service worker rewrite it (e.g. decrypt E2E content); falls back to classic push handling if the magic key is absent — [WWDC25 session 235](https://developer.apple.com/videos/play/wwdc2025/235/)
- Declarative push **still requires a server**: your JS gets a subscription, your server stores it and posts to the subscription URL (via APNs in WebKit) — [WWDC25 session 235](https://developer.apple.com/videos/play/wwdc2025/235/)
- The WWDC25 session does not address notifications created on-device without a push message — [WWDC25 session 235](https://developer.apple.com/videos/play/wwdc2025/235/) (silence, not a denial)
- Notification Triggers (`showTrigger` / `TimestampTrigger`): was only a Chrome experiment (origin trial Chrome 80-83, again from 86), "not on a standards track"; MDN has no page for it (404) — [HTTP Archive Web Almanac 2020](https://almanac.httparchive.org/en/2020/capabilities); BCD has no `TimestampTrigger` file ([BCD api/ listing, fetched as 404](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/TimestampTrigger.json))
- Background Sync, Periodic Background Sync, Background Fetch: BCD shows Safari = false for SyncManager, PeriodicSyncManager, BackgroundFetchManager — [BCD SyncManager](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/SyncManager.json), [PeriodicSyncManager](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/PeriodicSyncManager.json), [BackgroundFetchManager](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/BackgroundFetchManager.json); also listed "Not supported" by [firt.dev iOS PWA compatibility](https://firt.dev/notes/pwa-ios/) (secondary, third-party)
- Safari 27.0 added Service Worker static routing (InstallEvent.addRoutes), not any push or background feature — [WebKit Features for Safari 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/)
- No push, notification, background-sync item appears in the Safari 27.1 or 27.2 posts — [27.1](https://webkit.org/blog/17867/webkit-features-for-safari-27-1/), [27.2](https://webkit.org/blog/18515/webkit-features-for-safari-27-2/)

### Inferences
- No server-free reminder is possible in a PWA: a "you have not read today" nudge needs something that sends a push at a time. This reader already has a Cloudflare Worker; a cron-triggered Worker sending a (declarative) push is plausible but needs storing a push subscription server-side (that would break the "Worker only sees ciphertext" property for that one field; design choice, not tested).
- Classification: local scheduled reminder at fixed time — N / W (a Capacitor local-notifications plugin; official `@capacitor/local-notifications`, no Swift target needed; **unverified**) / not P. Effort: W = S; Paid: not for a personal install on own device with free signing (7-day re-sign limit, **unverified**), yes for a lasting TestFlight or App Store install. Server push from Worker in PWA — P, effort M, not paid.

### Gaps
- Did not find an Apple/WebKit statement that Notification Triggers are rejected; absence only. No WebKit standards-position issue for it surfaced in my search (an issue-list search for "periodic background sync" returned 0 results).
- Payload size limits, delivery-rate limits and silent-push policy: not in the sources fetched.

## 2. Badging API

### Takeaway
`navigator.setAppBadge` works only in Home Screen web apps (iOS 16.4+). Badge shows only once notification permission has been granted. It can be updated while the app is open and while a push event is being handled; there is no timer-driven update while the app is closed and no push.

### Cited Findings
- Badging API available for Home Screen web apps in iOS/iPadOS 16.4; permission is granted along with notification permission — [WebKit Features in Safari 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/)
- Exposed only to Home Screen web apps, not Safari tabs or WKWebView apps (as stated at 16.4) — [Badging for Home Screen Web Apps](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/) (relayed via search summary of the post)
- "The user must grant the app permission to display notifications before the badge will appear"; setAppBadge may be called any time; WebKit never exposes the user's badge setting to the app — [Badging for Home Screen Web Apps](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/)
- Counts can change while the app is open in the foreground or while handling push events in the background, even before display permission is granted — [Web Push for Web Apps on iOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Available in worker contexts; WebKit "encourages" updating the badge in the push handler; but each push must still show a visible notification — [Badging for Home Screen Web Apps](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/)
- Declarative Web Push payloads can carry an app badge (NotificationOptions `app_badge`) — [WWDC25 session 235](https://developer.apple.com/videos/play/wwdc2025/235/) (summary says "app badge" can be declared)

### Inferences
- The current app (badge set on hide, pagehide, save) is as good as a PWA gets without a server. A badge that clears at midnight or appears at, say, 20:00 while the app is closed needs a push (which must also show a notification) — i.e. a server.
- Classification: badge that updates on a schedule while closed — N (WidgetKit/UNUserNotificationCenter badge + BGTaskScheduler, not guaranteed timing) / W (a badge plugin; community, e.g. Capawesome badge, or official `@capacitor/push-notifications`; **unverified**); local notification can set badge number at a scheduled time, so `@capacitor/local-notifications` could do it (**unverified**). Effort S-M; Paid: only for durable install.

### Gaps
- Whether iOS 26/27 changed the permission rule: no WebKit post found; none of the 26.x/27.x posts mention badging.

## 3. Storage: eviction, 7-day cap, persist(), quotas, icon removal, backups

### Takeaway
Home Screen web apps are exempt from the 7-day script-writable-storage cap and get their own storage, separate from Safari. Quota is a fraction of disk (up to 60% per origin in Safari app; same for Home Screen app). Eviction under storage pressure can still happen to non-persistent origins; `persist()` is granted by heuristic. Deleting the icon deleting data is plausible but I found no primary source; backup inclusion is reported by one blogger only.

### Cited Findings
- "ITP deletes all cookies created in JavaScript and all other script-writeable storage after 7 days of no user interaction"; "The first-party domain of home screen web applications is exempt from ITP's 7-day cap"; their data is isolated from Safari — [WebKit Tracking Prevention](https://webkit.org/tracking-prevention/)
- Safari tab behaviour: that 7-day cap applies to a website's script-writable storage (IndexedDB, localStorage, SW registrations and cache) after 7 days of browser use without interaction — [WebKit Tracking Prevention](https://webkit.org/tracking-prevention/) (via search snippet)
- Quotas since Safari/iOS 17: browser app origin quota up to 60% of disk, overall up to 80%; other apps (WKWebView) 15%/20%; a Home Screen web app gets the same quota as in the browser app — [WebKit: Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/)
- Eviction (not user-initiated) can happen on quota overflow, system storage pressure, or long non-use; LRU by origin; persistent-mode origins may be excluded; `persist()` is granted using heuristics such as being a Home Screen web app, not guaranteed — [WebKit: Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/)
- StorageManager (persist/persisted) since Safari 15.2, estimate since 17; OPFS getDirectory since 15.2, createWritable since 26 — [BCD StorageManager](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/StorageManager.json), [BCD FileSystemFileHandle](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/FileSystemFileHandle.json); [WebKit Features in Safari 17.0](https://webkit.org/blog/14445/webkit-features-in-safari-17-0/) on the Storage API
- Adding to Home Screen copies Safari cookies (since iOS 17.2) but not localStorage/IndexedDB; no sharing afterwards — [firt.dev](https://firt.dev/notes/pwa-ios/) (secondary), [WWDC23 session 10120](https://developer.apple.com/videos/play/wwdc2023/10120/) (macOS: cookies copied once, local storage not)
- Home Screen web apps are included in iCloud Backup (but not listed in the backup settings list): one person decrypted a backup and found `Library/WebClips/` folders with large sizes; removing apps shrank the backup — [kryogenix.org 2024](https://www.kryogenix.org/days/2024/09/17/on-ios-home-screen-web-apps-are-part-of-your-icloud-backup/) (single third-party experiment, Sept 2024)
- Safari 27.2 fixed first-party cookies capped at seven days when a hostname is CNAMEd to another registrable domain; Safari 26.0 blocks known fingerprinting scripts from setting long-lived storage; none of this targets Home Screen apps — [27.2](https://webkit.org/blog/18515/webkit-features-for-safari-27-2/), [26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)

### Inferences
- For this app's data (localStorage blob + IndexedDB covers) the installed app is not subject to the 7-day cap, but is not eviction-proof; calling `navigator.storage.persist()` is cheap and the sync/export design remains the real safety net. Whether the app already calls persist(): not checked.
- Removing the icon removing localStorage/IndexedDB: not documented in anything I fetched; the project's own note says re-adding the icon wipes local data (repo CLAUDE.local.md, 2026-12-06), consistent but not primary-sourced.
- Classification: durable local data — P (already). Stronger durability (Keychain, Core Data, iCloud/CloudKit) — N / W (community plugins, **unverified**). iCloud sync of the JSON — N (CloudKit / iCloud Drive) or W only with a Swift target; effort M; Paid: yes for CloudKit/iCloud entitlements (**unverified**).

### Gaps
- Behaviour of data when the icon is removed: no primary source found.
- Whether iCloud backup restores web app storage contents: not confirmed (blog shows inclusion of the folder only; firt.dev says "Installation recovery with backup: since 11.3", unspecific).
- Whether the 7-day cap has been changed in iOS 26/27: no change found in Safari 26.x/27.x posts I fetched.

## 4. Background work (Background Sync, Periodic Sync, Background Fetch)

### Takeaway
None of the three exist in WebKit. Offline queueing works only while the page is open; no background execution except handling an incoming push.

### Cited Findings
- BCD: Safari false for SyncManager, PeriodicSyncManager, BackgroundFetchManager (see section 1 links). firt.dev agrees. 
- Service worker static routing arrived in Safari 27.0 — [WebKit 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/)
- WebKit standards positions: search for "periodic background sync" returned no issues — [WebKit/standards-positions search](https://github.com/WebKit/standards-positions/issues?q=is%3Aissue+periodic+background+sync) (coverage of that search is weak)

### Inferences
- Syncing the encrypted blob must stay "on open, on save, on visibilitychange" (as today). Background sync while closed is N-only (BGTaskScheduler, no timing guarantee) or W via a Swift target; effort M-L; Paid: for durable install.

### Gaps
- No Apple statement of intent either way.

## 5. Vibration API and haptics

### Takeaway
No `navigator.vibrate` on iOS. The `<input type=checkbox switch>` tick (Safari 17.4+) fires only from a direct user tap on a switch; the label.click() programmatic trick was closed by WebKit in a May 2026 commit and reportedly shipped in iOS 26.5, and stays closed in iOS 27. No programmatic haptic from the web as of Dec 2026.

### Cited Findings
- WebKit PR #65327 (merged 21 May 2026): haptics on switch now need a trusted event plus user activation, so script `click()` on an associated label no longer triggers it; an earlier change already required user activation; the PR itself names no release; a comment attributes it to iOS 26.5 and says it stays closed in iOS 27 (third-party claim) — [WebKit PR 65327](https://github.com/WebKit/WebKit/pull/65327)
- Standards-positions issue #747 (opened 1 Dec 2026 by a third party): proposal for a Web Haptics API; WebKit has not taken a position (label "Todo"); assigned 3 Dec 2026; WebKit opposed the Vibration API earlier (#267 per the author) — [standards-positions #747](https://github.com/WebKit/standards-positions/issues/747)
- Switch element introduced in Safari 17.4 — via search summary of WebKit's blog (not fetched directly; **unverified** version) 
- No Vibration API in iOS Safari — MDN page flags "limited availability"; BCD/firt.dev: not supported — [firt.dev](https://firt.dev/notes/pwa-ios/)
- One vendor library claims its trick survives 26.5: conflicting with the WebKit PR; treat as **unverified**.
- No haptics items in Safari 27.0 / 27.1 / 27.2 posts — [27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/)

### Inferences
- A rendered `<input type=checkbox switch>` that the reader actually taps (e.g. a "log today" toggle styled as a switch) still gets a system haptic; a haptic on an arbitrary save button cannot be done. Matches the project's existing "visual feedback only" rule.
- Classification: haptic on Save — W (official `@capacitor/haptics`, no Swift target needed; **unverified**) / N (UIImpactFeedbackGenerator); effort S; Paid: no for own device with free signing, yes for durable install.

### Gaps
- Exact iOS release containing the label.click() fix: not confirmed from Apple; only the WebKit merge date.

## 6. Web app manifest features on iOS; "Open as Web App" in iOS 26

### Takeaway
iOS 26 made "Open as Web App" the default for every site added to the Home Screen (user can toggle it off); no manifest is needed, but a manifest's icons and fields are still used. shortcuts, share_target, protocol handlers and screenshots are not supported on iPhone; id and scope are.

### Cited Findings
- iOS/iPadOS 26: "By default, every website added to the Home Screen opens as a web app"; users can turn off "Open as Web App"; manifest still honoured; "zero requirements for installability" — [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/), [WWDC25 beta post](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/)
- Manifest icons are used if defined; SVG and data-URL icons supported in iOS 26 — [WWDC25 beta post](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/)
- Manifest `id` supported since 16.4 (separate installs, Focus sync); `scope`: links outside scope open in Safari View Controller on iOS — [WebKit 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/), [WWDC23 10120](https://developer.apple.com/videos/play/wwdc2023/10120/)
- Add to Home Screen from Safari View Controller (iOS 17) and other browsers (16.4) — [WebKit 17.0](https://webkit.org/blog/14445/webkit-features-in-safari-17-0/), [WWDC23 10120](https://developer.apple.com/videos/play/wwdc2023/10120/)
- shortcuts: macOS only (17.4), not iOS; share_target: not supported, WebKit bug 194593 still NEW with a comment on 2026-12-04; protocol handlers: not supported; screenshots: not supported on iOS (per secondary table); maskable/monochrome icons ignored; apple-touch-icon overrides manifest icons; splash only via `apple-touch-startup-image` — [firt.dev](https://firt.dev/notes/pwa-ios/), [WebKit bug 194593](https://bugs.webkit.org/show_bug.cgi?id=194593), [waiff/sreality #1763](https://github.com/waiff/sreality/issues/1763) (third-party notes, partly unverified)
- Safari 27.0 notes: bug 326500 (iOS 27.0.1): a `device-height` media query in a splash makes the app launch black; safe-area regressions reported on 26.1/27 betas/27.0.1 — [waiff/sreality #1763](https://github.com/waiff/sreality/issues/1763) (third-party, **unverified**)
- Safari 26.2 fixed audio failing to play on reopening a Home Screen web app — [WebKit 26.2](https://webkit.org/blog/17640/webkit-features-for-safari-26-2/)
- File handling: no source found.

### Inferences
- Icon change after install: iOS keeps the install-time icon (project note, 2026-12-06); no primary doc found on whether iOS 26/27 refreshes it. Remove and re-add (needs export/sync first).
- Share-into-app (e.g. share a book page from Safari) — not a PWA feature: N (Share Extension) / W with a Swift target; effort M; Paid: yes for extensions to be durable (**unverified**).
- Home-screen widget / App Shortcuts / Live Activities for web apps: I found no mention in any WebKit post (see Gaps); they need WidgetKit/ActivityKit/App Intents, so N-only or W with a Swift extension (Capacitor has no official widget plugin I could confirm; **unverified**); effort L; Paid: yes (App Groups, extensions on a durable install; **unverified**).

### Gaps
- No primary Apple page found for the icon update behaviour, file_handlers, shortcuts on iOS, screenshots on iOS.
- Apple's support page for "Open as Web App" came back as only a table of contents.

## 7. Camera, scanning

### Takeaway
getUserMedia works in standalone mode (reports since iOS 13.4/14.x; flaky history). BarcodeDetector is not available in Safari on iOS; WebKit's position is "support" (April 2024) but the implementation is behind an off-by-default flag. Barcode scanning needs a WASM/JS decoder or a native plugin.

### Cited Findings
- WebKit position on Accelerated Shape Detection (BarcodeDetector/FaceDetector/TextDetector): "support", finalized 30 Apr 2024; an Apple engineer said a draft implementation exists behind an experimental flag, off by default — [standards-positions #174](https://github.com/WebKit/standards-positions/issues/174)
- Safari 17 flag only; iOS not released; MDN marks it experimental — [BCD BarcodeDetector](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/BarcodeDetector.json); [caniuse BarcodeDetector](https://caniuse.com/mdn-api_barcodedetector) (via search snippet: disabled by default 17.0 through 27.3 TP)
- Safari 27.0 mentions no BarcodeDetector; only ImageCapture takePhoto/applyConstraints queueing and orientation fixes — [WebKit 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/)
- ImageCapture.grabFrame added in Safari 26 — [WWDC25 beta post](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/)
- getUserMedia in standalone Home Screen apps works from 13.4 beta per WebKit bug comments, with later permission-reset bugs — [WebKit bug 185448 (search result only)](https://bugs.webkit.org/show_bug.cgi?id=185448); firt.dev lists getUserMedia "since 13.0" — [firt.dev](https://firt.dev/notes/pwa-ios/)
- Safari 26.2 fixed the camera indicator staying on after a call ends — [WebKit 26.2](https://webkit.org/blog/17640/webkit-features-for-safari-26-2/)
- Live Text "Text from camera" in Safari search fields: only found via secondary article; no web-API for it — [DEV Community article](https://dev.to/ilhannegis/barcode-scanning-on-ios-the-missing-web-api-and-a-webassembly-solution-2in2) (secondary; **unverified** against Apple)
- `<input type=file capture>` was not researched.

### Inferences
- ISBN scanning in the PWA: getUserMedia + JS/WASM decoder (e.g. ZXing/ZBar, no build step possible via a vendored module); effort M; Paid no. Native: VisionKit DataScanner (N) or a Capacitor barcode plugin (official `@capacitor/barcode-scanner`, community `@capacitor-mlkit/barcode-scanning`; **unverified**); effort S-M; Paid: for durable install.

### Gaps
- `capture` attribute behaviour on iOS, and whether Live Text works inside web views in 2026: not confirmed from primary sources.

## 8. Navigation and UI pains: View Transitions, back, scroll, keyboard, date input

### Takeaway
WebKit has shipped same-document View Transitions (Safari 18.0), cross-document (18.2), the Navigation API incl. hasUAVisualTransition (26.2). `interactive-widget` is in WebKit source but not in released iOS Safari through 27.2. VirtualKeyboard API not supported. History scroll restoration in standalone is still a developer-reported pain with no WebKit fix found.

### Cited Findings
- View Transitions API in Safari 18.0 (iOS 18); cross-document with `@view-transition`, plus pageswap/pagereveal in 18.2 (9 Dec 2024) — [WebKit 18.0](https://webkit.org/blog/15865/webkit-features-in-safari-18-0/), [WebKit 18.2](https://webkit.org/blog/16301/webkit-features-in-safari-18-2/)
- Safari 26.2 (12 Dec 2025): Navigation API, `document.activeViewTransition`, fixes for fixed/sticky clipping and flicker during view transitions — [WebKit 26.2](https://webkit.org/blog/17640/webkit-features-for-safari-26-2/)
- NavigateEvent (including `hasUAVisualTransition`) Safari 26.2 per BCD — [BCD NavigateEvent](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/NavigateEvent.json)
- Safari 26.2 also fixed some sites not revealing the focused element when the keyboard appears — [WebKit 26.2](https://webkit.org/blog/17640/webkit-features-for-safari-26-2/)
- Safari 27.0/27.2: only bug-level fixes for view transitions (sRGB snapshot colour space, rule insertion) and keyboard paste in number fields; no new keyboard/viewport API — [27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/), [27.2](https://webkit.org/blog/18515/webkit-features-for-safari-27-2/)
- `interactive-widget`: implemented in WebKit source around mid-Aug 2026, not shipped in a public Safari/TP as of 11 Sep 2026 — [bram.us](https://www.bram.us/2026/09/11/webkit-supports-interactive-widget-and-hopefully-safari-will-too/); caniuse: not in iOS Safari through 27.2, Safari 27.3 TP only (desktop-vs-iOS disputed) — [caniuse](https://caniuse.com/mdn-html_elements_meta_name_viewport_interactive-widget)
- VirtualKeyboard API: Safari false — [BCD VirtualKeyboard](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/VirtualKeyboard.json)
- Safari 26.4: Keyboard Lock API (fullscreen) — not relevant to iPhone soft keyboard — [WebKit 26.4](https://webkit.org/blog/17862/webkit-features-for-safari-26-4/)
- Date input: Safari 27.0 only fixed `:in-range` matching on date/time inputs without min/max; nothing about the popover closing on re-render — [WebKit 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/)
- Scroll restoration, back swipe: third-party reports that history entries added by pushState without a tap are skipped on swipe-back (WebKit bug 248303) and standalone has its own quirks — [waiff/sreality #1763](https://github.com/waiff/sreality/issues/1763) (third-party, **unverified**)
- Screen Wake Lock: Safari 16.4; Home Screen web apps were fixed in 18.4 — [WebKit 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/), [WebKit 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)

### Inferences
- The project's existing approach (visualViewport lift, own back control, skip transition on swipe-back via hasUAVisualTransition) is still the correct approach; hasUAVisualTransition itself is now backed by the Navigation API shipped in 26.2 (project gotcha note, 2026-12-04, refers to it).
- Wrapper does not fix these: a WKWebView still has the same engine; a native SwiftUI screen would. Classification: N for native navigation/keyboard feel; effort L.

### Gaps
- Scroll restoration on history.back in standalone: no WebKit post found; **unverified**.
- iOS 26.x/27.x date-input popover behaviour: not confirmed.

## 9. Other relevant additions since 2024 (Wake Lock, Share, File System, Digital Credentials, WebAuthn, widgets, Live Activities, EU DMA)

### Takeaway
Wake Lock, Web Share (send), OPFS with writable streams, WebAuthn and Digital Credentials all exist; File System Access *pickers* do not. I found no widget, Shortcuts or Live Activities integration for web apps. EU: Apple reversed its plan to remove Home Screen web apps (iOS 17.4, March 2024).

### Cited Findings
- Wake Lock: Safari 16.4; Home Screen apps fixed 18.4 (above).
- Web Share (navigator.share) since 12.1, Share Target not supported — [firt.dev](https://firt.dev/notes/pwa-ios/) (secondary)
- OPFS since 15.2, `createWritable` (File System WritableStream) since 26.0 — [BCD FileSystemFileHandle](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/FileSystemFileHandle.json), [WebKit 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Digital Credentials API in Safari 26 (iOS 26) with Apple Wallet; WebDriver support in 27.0 — [WWDC25 beta post](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/), [WebKit 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/)
- WebAuthn PRF extension in Safari 26.4 — [WebKit 26.4](https://webkit.org/blog/17862/webkit-features-for-safari-26-4/)
- EU: Apple said in Feb 2024 it would remove Home Screen web apps in the EU in iOS 17.4 beta, reversed on 1 Mar 2024 (WebKit-based web apps only) — [TechCrunch](https://techcrunch.com/2024/03/01/apple-reverses-decision-about-blocking-web-apps-on-iphones-in-the-eu/); article does not state current 2026 status
- Search of Safari 26.x/27.x posts: no item on widgets, Shortcuts/App Intents, or Live Activities for web apps (absence).

### Inferences
- Classification: Home Screen widget (streak, today's progress) — N only (WidgetKit); W only with a Swift Widget extension reading a shared App Group, no official Capacitor plugin confirmed (**unverified**); effort L; Paid: yes (App Groups need a provisioning profile, **unverified**). Live Activities — N (ActivityKit); W via community plugin plus Swift target (**unverified**); effort L; Paid: yes. App Shortcuts / Siri "log 10 pages" — N (App Intents); effort M; Paid: for durable install. Export to a file via share sheet: P (Blob + navigator.share or download).
- iCloud/Files sync of the JSON without a server: N/W only (no iCloud API on the web).
- "Install without the App Store, no account": the PWA route needs no Apple Developer membership; routes 1 and 2 need one (99 USD/year) for non-expiring installs on a phone (free signing re-signs weekly; **unverified**, not fetched from Apple in this pass).

### Gaps
- Current EU status of Home Screen web apps in December 2026: not found.
- Live Activities / widgets for web apps: absence of evidence in WebKit posts only; Apple Developer docs not searched.
