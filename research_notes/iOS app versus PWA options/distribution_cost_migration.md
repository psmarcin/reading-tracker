# iOS app versus PWA: distribution, cost, maintenance, data migration (state as of 2026-12-06)

Method note: Apple pages were read on 2026-12-06 through a fetch tool; the supported-capabilities table was parsed from the raw HTML (check icons in the page source), because the text view drops them. Apple pages carry only "Copyright 2026", no revision date. Anything not confirmed on a primary page is marked **unverified**.

Current platform baseline (needed for every section):
- iOS 27, Xcode 27 and Safari 27 shipped together on 2026-09-14 — [Apple Safari 27 notes date via openpwa.net](https://openpwa.net/reference/platforms/ios-by-version/) (secondary aggregator, quoting Apple's release notes) and [ppc.land/search summary](https://ppc.land/safari-27-1-on-iphone-duo-runs-web-pages-from-382-to-951-pixels-wide/) (secondary). Apple's own Xcode table confirms Xcode 27 / 27.1 / 27.2 with iOS 27 SDKs — [Apple Xcode support](https://developer.apple.com/support/xcode/).
- Latest Apple news headlines on 2026-12-06 include "Siri AI is now open to all developers" (2026-11-03), "Updated App Review Guidelines" (2026-10-16), "Updated Apple Developer Program License Agreement" (2026-10-13). No headline on the news index mentions DMA, Japan or WebKit — [Apple Developer News](https://developer.apple.com/news/).

## 1. Free Apple ID (Personal Team) signing

### Takeaway
A free Personal Team can put the app on the reader's own iPhone, but the profile lasts 7 days, so someone with a Mac and Xcode must rebuild and reinstall weekly. Apple's own capability table says free accounts get App Groups, Background Modes, HealthKit, Keychain sharing and Maps, but not Push, iCloud/CloudKit, Siri, Associated Domains, Time Sensitive Notifications or Family Controls.

### Cited Findings
- Free account limits (Personal Team in Xcode): "Up to 10 App IDs, which expire after 7 days; up to 3 devices, which expire after 7 days; up to 3 apps per device; provisioning profiles expire 7 days after issuance, so you must rebuild and reinstall apps periodically" (fetch-tool paraphrase of the page; verify wording on page) — [Apple, Compare memberships](https://developer.apple.com/support/compare-memberships/)
- Paid membership "needed to build and test advanced capabilities and services", plus Certificates/Identifiers/Profiles, App Store Connect, TestFlight, Xcode Cloud, notarization — [Apple, Compare memberships](https://developer.apple.com/support/compare-memberships/)
- Apple's own guidance for personal sharing: "If you build an app that you just want to show to family and friends, the App Store isn't the best way to do that. Consider using Xcode to install your app on a device for free or use Ad Hoc distribution available to Apple Developer Program members." — [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Dev/ad hoc-signed apps on teams created after 2021-06-06 must "check in with the PPQ service when the app is first launched"; if the device cannot reach ppq.apple.com "the app may not launch"; an "offline provisioning profile valid for 7 days" option exists — [Apple, Provisioning profile updates](https://developer.apple.com/help/account/provisioning-profiles/provisioning-profile-updates)
- Expiry symptom (community, not Apple): app stops opening after the 7 days until rebuilt in Xcode; "Unable to Verify App"; Cmd+R re-signs and restarts the window — [Expo blog](https://expo.dev/blog/apple-developer-program-explained-free-vs-paid), [codemia](https://codemia.io/knowledge-hub/path/test_ios_app_on_device_without_apple_developer_program_or_jailbreak), [zudo-tauri-wisdom](https://zudo-tauri-wisdom.takazudomodular.com/docs/mobile/ios-signing-free-team/)
- Developer Mode is required on iOS 16+ for development-signed builds (community) — [BetaDrop](https://betadrop.app/free-apple-developer-account/)

Apple "Supported capabilities (iOS)" table, columns ADP (paid) / ADEP (Enterprise) / Apple Developer (free). Page header: "The capabilities available to an iOS provisioning profile depend on your program membership." Free column: "Apple Account holders who have agreed to the Apple Developer Agreement ... No cost ... developers can't distribute apps." The page never says "Personal Team"; mapping free = Personal Team is my inference. Footnote "*" = "Development only." — [Apple, Supported capabilities (iOS)](https://developer.apple.com/help/account/reference/supported-capabilities-ios)

Free column = available (parsed from page HTML):
- App groups, Background modes, Data protection, HealthKit, HomeKit, Inter-App Audio, Keychain sharing, Maps, Wireless Accessory Configuration.

Free column = NOT available (paid only):
- Push notifications, iCloud: CloudKit / iCloud documents / key-value storage, Siri, Associated domains, Time Sensitive Notifications, Communication Notifications, Family Controls (development) * (ADP only, development only), Sign in with Apple, In-App Purchase, Game Center, Apple Pay, Wallet, App Attest, Network extensions, NFC Tag Reading, Personal VPN, Fonts, Access WiFi information, ClassKit, Group Activities, Push to Talk, WeatherKit, Shared with You, Messages Collaboration.

Not in the table at all: WidgetKit, Live Activities, Share extensions, watchOS apps (the iOS table lists capabilities only; a separate watchOS table exists, not read). Extensions are extra targets with their own App ID and bundle ID.

### Inferences
- Widgets need App Groups to share data with the app; the table says App Groups is free, so a WidgetKit extension appears feasible on a Personal Team. This **conflicts with what I would expect from community reports** (many claim free teams cannot use App Groups); I did not find or verify those reports, so test it with a throwaway project before planning around it.
- Each extension consumes an App ID: app + widget + share extension = 3 of the 10 App IDs (inference; the 10-ID cap also expires after 7 days per Apple).
- Live Activities updates normally arrive by push (needs paid Push capability); local-only start/update may work (**unverified**).
- Push (APNs), iCloud sync, Siri/App Intents-with-donation and Time Sensitive all need the paid program. The reader's current needs (local badge, Worker sync) need none of these. App icon badge uses local notification permission, not Push capability (Capacitor local-notifications docs list only Time Sensitive and Critical as capability-gated) — [Capacitor Local Notifications](https://capacitorjs.com/docs/apis/local-notifications).
- Unofficial auto-refresh tools (AltStore, SideStore) re-sign on a schedule using the same free 7-day limit; they need a computer or on-device VPN loopback trick and are not Apple-sanctioned. **Unverified**: I did not fetch their docs; mention only as a community option.

### Gaps
- What happens to app DATA when the profile expires: Apple pages do not say. Community lore: app icon stays, launch fails, data stays and returns after re-signing with the same bundle ID; deleting the app deletes data. **Unverified**, no primary source.
- Official statement of the 7-day expiry in Xcode docs: only found on the compare-memberships page (via fetch tool paraphrase); the "3 devices/3 apps" numbers are repeated by community sources.
- watchOS capabilities table not read.

## 2. Paid Apple Developer Program

### Takeaway
USD 99 per year (EU local price shown only at enrollment; one third-party table says about EUR 98.99, unverified). Paid gives 1-year dev profiles (unverified on a primary page), TestFlight with 90-day builds, and the only low-effort year-round route for a family member is TestFlight (re-upload a build about every 90 days) or an ad hoc/dev install renewed yearly.

### Cited Findings
- Fee: "99 USD per membership year"; prices vary by region and show in local currency during enrollment; individual enrollment needs 2FA Apple Account, age of majority, legal name, verified details — [Apple, Enroll](https://developer.apple.com/programs/enroll/), [Apple, Programs](https://developer.apple.com/programs/)
- EUR price ~EUR 98.99 for DE/FR/ES/IT/NL/IE: single third-party blog table, not Apple — [Borel](https://borel.one/blog/how-much-does-it-cost-to-publish-an-app-on-the-app-store) (**unverified**)
- Device registration: "up to 100 ... per product family, per membership year" (iPhone, iPad etc. each 100); disabling does not free a slot; slots reset at new membership year — [Apple, Devices overview](https://developer.apple.com/help/account/devices/devices-overview)
- TestFlight: "You can test a build for up to 90 days"; internal testers "up to 100 App Store Connect users with access to your content"; external up to 10,000; for external testers the first build of an app "gets sent to App Review"; "A review is required only for the first build." Internal-tester review: page does not state a beta review requirement for internal; commonly none (**unverified** on this page) — [Apple, TestFlight overview](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/)
- Lapse: "If your Apple Developer Program membership expires, your apps will no longer be available for download and you won't be able to submit new apps or updates or access Certificates, Identifiers & Profiles. However, your apps will still function for users who have already installed or downloaded them" — [Apple, Renewal](https://developer.apple.com/help/account/membership/renewal)
- Registered devices are removed 180 days after expiry unless you opt in earlier; renewal can start 30 days before; renewal after expiry restores free apps within 24 hours; auto-renew available in some regions — [Apple, Renewal](https://developer.apple.com/help/account/membership/renewal), [Apple, Removing devices](https://developer.apple.com/help/account/devices/removing-devices-for-membership-expiration)
- Enterprise program: for "organizations that distribute privately to employees through an internal system or MDM"; eligibility required; apps keep running 90 days after expiry — [Apple, Compare memberships](https://developer.apple.com/support/compare-memberships/), [Apple, Renewal](https://developer.apple.com/help/account/membership/renewal)
- App Store review: Guideline 4.2: "Your app should include features, content, and UI that elevate it beyond a repackaged website."; 4.2.2 rejects "web clippings ... or a collection of links" — [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Unlisted App Distribution: "discoverable only with a direct link"; requires app "ready for final distribution and submitted to App Review", a review note, and a request form; declined for beta/prerelease apps — [Apple, Unlisted App Distribution](https://developer.apple.com/support/unlisted-app-distribution/)
- App Store uploads must use Xcode 26+ with iOS 26 SDK since 2026-04-28; since 2026-09-09 apps must target iOS 13 or later — [Apple, Upcoming requirements](https://developer.apple.com/support/upcoming-requirements/)

### Inferences
- A single-reader offline tracker repackaged with Capacitor and no native features has real 4.2 rejection risk; adding a native widget or badge/notification helps but is not a guarantee (inference from the guideline text). Unlisted distribution still goes through App Review, so it does not avoid 4.2.
- "Why not Enterprise": ADEP is for employees of an organization with eligibility vetting; a hobbyist does not qualify (inference from Apple's description; I found no Apple sentence that says "individuals cannot join").
- Least-effort year-round route for a family member's iPhone: TestFlight internal testing. Add the family member as an App Store Connect user (internal tester), install via TestFlight app; recurring task = upload a fresh build at least every 90 days (plus renew membership yearly). Fallback: Xcode direct install or ad hoc profile, recurring task = re-sign yearly **if** dev/ad hoc profiles last 1 year, which I could **not confirm on an Apple page** (ad hoc page and dev-profile page did not state lifetime).
- If membership lapses: installed apps keep working (Apple's renewal text), but TestFlight builds still expire at 90 days and dev profiles expiring later would stop launching (inference). No updates possible.

### Gaps
- 1-year provisioning profile lifetime: not stated on the Apple pages I fetched (dev, ad hoc, profile updates). Widely repeated; unverified here.
- EU euro price from Apple: not on fetched pages.
- Whether TestFlight internal builds skip Beta App Review: the overview page only says review "may" be required for external testers; internal exemption not quoted.
- Apple "Programs overview" and "Fee waivers" pages (linked from how-it-works) not read.

## 3. EU alternative distribution (DMA) and Japan

### Takeaway
Web Distribution and alternative marketplaces need Apple authorization plus a financial-stability or scale criterion that a hobbyist cannot meet, so they do not help a one-user app. From 2026-10-01 the Core Technology Fee is replaced by a 5% Core Technology Commission on digital sales, which a free personal app would not trigger, but eligibility still blocks it.

### Cited Findings
- Web Distribution: "authorization from Apple is required"; eligibility = at least one of: moderate D&B financial-stability score; publicly traded; venture funding from an established firm; a financial audit by a licensed accountant; government/education/nonprofit approved for fee waiver; "a stand-by letter of credit of USD 1,000,000"; or "One million first annual installs worldwide". No EU legal-entity requirement any more — [Apple, DMA and apps in the EU](https://developer.apple.com/support/dma-and-apps-in-the-eu/)
- Alternative marketplaces: same seven criteria; apps must be notarized (baseline review of "accuracy, functionality, safety, security, and privacy"); no In-App Purchase — [Apple, DMA and apps in the EU](https://developer.apple.com/support/dma-and-apps-in-the-eu/)
- Core Technology Fee "has been replaced by the Core Technology Commission, a simple 5% commission on digital transactions in apps distributed outside the App Store", effective 2026-10-01 (agreement updated 2026-08-18, Attachment 14). Free apps: page implies no commission because it covers "paid apps and digital goods", not stated explicitly — [Apple, DMA and apps in the EU](https://developer.apple.com/support/dma-and-apps-in-the-eu/)
- Japan: iOS 26.2 and later allow alternative marketplaces and outside-IAP payments for developers with apps in Japan; same 5% CTC; page covers marketplaces only, nothing on direct web install or individual sideloading; members had to accept the updated agreement by 2026-03-17 — [Apple, Distribution in Japan](https://developer.apple.com/support/app-distribution-in-japan)
- Japan law (MSCA) took effect 2025-12-18 (from search summary, secondary) — [Apple Newsroom](https://www.apple.com/newsroom/2025/12/apple-announces-changes-to-ios-in-japan/) (listed in search results; page itself not fetched)

### Inferences
- A hobbyist with one user fails every eligibility bullet (unless an audit or letter of credit is bought), and it still requires the paid program plus notarization. Not worth it.
- No Apple page I read allows self-signed sideloading for individuals in the EU or Japan by Dec 2026. Absence of evidence on pages read, not proof.

### Gaps
- "Membership tenure" and "app install threshold" requirements mentioned in the brief: the current Apple page lists no tenure requirement; only the 1M installs criterion.
- Other regions' rule changes (US court-ordered link-outs, UK, Brazil) not researched.
- Fee waiver terms for non-profit route not read in full.

## 4. Tooling, versions, and yearly upkeep

### Takeaway
A Mac with current Xcode is mandatory for both native and Capacitor routes. Capacitor ships a major about every 11 months and each recent one raised the Xcode requirement; Capacitor 9 needs Xcode 27 and macOS Tahoe 26.6.

### Cited Findings
- Xcode 27.2 needs "macOS Tahoe 26.6 or later", SDK iOS 27.2, deployment targets iOS 15–27; Xcode 27.3 beta 2 exists; Xcode 26.6 is last of 26 line — [Apple, Xcode support](https://developer.apple.com/support/xcode/)
- Capacitor major dates from the npm registry: 7.0.0 2025-01-20; 8.0.0 2025-12-08; 9.0.0 2026-11-30; latest 9.1.0 published 2026-12-04 — [npm registry @capacitor/core](https://registry.npmjs.org/@capacitor/core)
- Capacitor 9: "requires iOS 16.0 or greater", "Xcode 27 or newer", "NodeJS 24 or greater"; SPM builds from source in node_modules; apps boot from a SwiftUI App struct (Main.storyboard removed, AppDelegate slimmed); CocoaPods Trunk "expected to become read-only on December 2, 2026" — [Capacitor, Update to 9](https://capacitorjs.com/docs/updating/9-0)
- Capacitor 8: Xcode 26+, iOS 15 minimum; CLI creates new iOS projects with SPM by default — [Capacitor, Update to 8](https://capacitorjs.com/docs/updating/8-0)
- SPM available since Capacitor 6; "Almost all current capacitor-team supported plugins support SPM"; CocoaPods not declared deprecated but migration urged — [Capacitor, SPM](https://capacitorjs.com/docs/ios/spm)
- Deployment targets: current Xcode lets you target iOS 15–27 — [Apple, Xcode support](https://developer.apple.com/support/xcode/)

### Inferences (estimates, not sourced)
- Estimated yearly maintenance hours: PWA 1–3 h (iOS Safari regressions, SW cache bump); Capacitor wrapper 6–15 h (major upgrade each ~12 months driven by Xcode, plugin updates, re-signing, TestFlight upload); native SwiftUI 8–25 h at first (SwiftUI API drift and new Xcode warnings, data-format code owned by you) dropping once stable; add about 0.5 h per re-sign on a free account (52 per year, about 15–30 min each including cable or Wi-Fi pairing).
- Capacitor's recent majors force a full-Xcode jump every year, so the wrapper inherits native yearly breakage plus npm churn; SwiftUI has only the OS cycle. Both depend on the Mac staying on a supported macOS.

### Gaps
- No Apple page lists breakage rates; hours above are my estimates.
- Capacitor 9's own 'what changed' list was truncated in the fetch; some iOS breaking changes may be missing.

## 5. Capacitor and WKWebView specifics for a no-build-step site

### Takeaway
Capacitor can wrap a plain static folder: point webDir at it, keep a head tag in index.html, and use window.Capacitor for plugins. Service workers do not work on the capacitor:// scheme, but they are not needed because assets are bundled; loading the live Pages URL via server.url is officially "not intended for production".

### Cited Findings
- Capacitor "was designed to drop into any modern JavaScript web app"; needs package.json, a folder for web assets with index.html at root; index.html "must have a <head> tag in order to properly inject Capacitor"; steps: npm i @capacitor/core @capacitor/cli, npx cap init, set webDir, add ios, npx cap sync — [Capacitor, Getting started](https://capacitorjs.com/docs/getting-started)
- Global object: "It is available at window.Capacitor, but the preferred usage for modern JavaScript apps is to import it" — [Capacitor, Web API](https://capacitorjs.com/docs/core-apis/web). Plugin calls through window.Capacitor.Plugins without a bundler: not documented on pages I read (**unverified**); plugin JS is normally imported from npm, which a no-bundler setup would have to copy or vendor.
- webDir: "The directory of your compiled web assets."; iosScheme default capacitor, hostname default localhost (kept for secure-context APIs); server.url: "Load an external URL in the Web View." and "**This is not intended for use in production.**"; ios.limitsNavigationsToAppBoundDomains recommended if Info.plist has WKAppBoundDomains, and localhost must be listed — [Capacitor, Configuration](https://capacitorjs.com/docs/config)
- Service workers: WebKit bug "WKWebView support for Service Workers" is still NEW; a commenter reports that with AppBoundDomains "navigator.serviceWorker is exposed, but workers can only be loaded via HTTP or HTTPS protocols"; Capacitor/Cordova custom-scheme apps cannot use SW for offline — [WebKit Bugzilla 206741](https://bugs.webkit.org/show_bug.cgi?id=206741) (comments are by users, not Apple)
- firt.dev (iOS 14 analysis): "When you use a WKWebView, Service Workers are not available." "If you enable App-Bound domains, you will have Service Worker support."; registration and Cache Storage "not shared with Safari, installed PWAs, or other apps" — [firt.dev iOS 14](https://firt.dev/ios-14/) (secondary; author notes Apple did not document it)
- App-Bound Domains: up to 10 domains via WKAppBoundDomains; limitsNavigationsToAppBoundDomains = YES blocks navigation elsewhere ("App-bound domain failure"); with opt-in but no flag, "JavaScript injection, custom style sheets, cookie manipulation, and message handler use is denied" — [WebKit, App-Bound Domains](https://webkit.org/blog/10882/app-bound-domains/) (service workers not mentioned there)
- Capacitor's local-notifications plugin has an iOS badge property (official, since 8.3.0); no official badge plugin found: capawesome badge plugin is community and its original repo was archived 2023-04-01 — [Capacitor Local Notifications](https://capacitorjs.com/docs/apis/local-notifications), [Capawesome badge](https://github.com/capawesome-team/capacitor-badge)
- Repo facts (checked): the app registers sw.js at js/app.js:191-195 and uses navigator.setAppBadge (js/badge.js:8-14) and visualViewport for keyboard lift (js/calendar.js:135-139, js/sheet.js:274-292).

### Inferences
- Under capacitor://localhost, navigator.serviceWorker.register('sw.js') would fail (unsupported scheme); guard with try/catch or skip when Capacitor.isNativePlatform(). The bundle is the offline cache, so no SW needed; updates then arrive only via new builds, losing deploy-by-push (the PWA's best property).
- server.url to https://psmarcin.github.io/reading-tracker/: origin stays github.io, Worker CORS stays unchanged, deploy-by-push is kept, but the app has no offline start if the SW does not run in that web view (SW would require WKAppBoundDomains + the flag; Capacitor tooling plumbs the flag through ios.limitsNavigationsToAppBoundDomains). Plus the not-for-production warning and a worse 4.2 posture (a bare website in a shell). Whether Capacitor plugins stay available over a remote server.url: believed yes, **unverified**.
- Hand-made WKWebView shell: WKURLSchemeHandler cannot serve the https scheme (WKWebView reserves it) and custom schemes block SW, so choices are loadFileURL (file origin, no SW, localStorage keyed to file origin) or a custom scheme (no SW). WKScriptMessageHandler works as a bridge for badge. This is how Capacitor itself works; hand-rolling saves little.
- PWA pains in WKWebView, by my reasoning not tests: keyboard overlaying page and visualViewport lift stay (same engine); date-input popover closing on re-render stays (engine behaviour); scroll restoration on history.back and view-transition/back-swipe fights change: allowsBackForwardNavigationGestures is off by default in WKWebView, so there is no system swipe fighting the app's own edge strip unless you turn it on; safe areas change (contentInset setting; env(safe-area-inset-*) still works). All **unverified** until tried on device. Apple property pages could not be extracted by the fetch tool (title only).

### Gaps
- No primary Apple page quoted for allowsBackForwardNavigationGestures, limitsNavigationsToAppBoundDomains or WKWebsiteDataStore (pages returned title only).
- Whether Safari 27 changed service worker support in WKWebView: no evidence found; openpwa notes Safari 27 adds the Service Worker static routing API (page-level, not WKWebView).
- Capacitor docs page for service workers or PWA on native: none found.

## 6. Data migration

### Takeaway
The PWA's localStorage and IndexedDB live in the Home Screen web app container and are not readable from a native app or another WKWebView, so data must move through an export file or the sync blob. Pasting the sync key into the new app and restoring is the safer bridge; a file export is the backup.

### Cited Findings
- Home Screen web app storage is isolated from Safari: Safari copies cookies only when a web app is added, "no other kind of local storage" — for the Dock case on Mac, WebKit says "Safari does not copy over any other kind of local storage" — [WebKit, Safari 17.0 features](https://webkit.org/blog/14445/) (Mac Dock text; the iOS Home Screen equivalent is shown in the secondary source below)
- Secondary: iOS Home Screen web app data is kept isolated from Safari; Safari 17.2 copies cookies only, not localStorage/IndexedDB — [openpwa.net, Home Screen storage isolation](https://openpwa.net/reference/storage/home-screen-storage-isolation/) (listed in search results, page not fetched, **unverified**)
- Service worker registration and cache storage are "not shared with Safari, installed PWAs, or other apps using WKWebView and App Bound Domains on the same origins" — [firt.dev iOS 14](https://firt.dev/ios-14/)
- Per-app sandboxing of WKWebView default data store: only my general knowledge; Apple page not extractable — **unverified**
- Worker CORS: allowed origins are an exact-match list from the ALLOWED_ORIGINS secret; a request with no Origin header is still served, just without CORS headers; this is the repo's sync/worker.js lines 12-26 — local file (checked)
- Capacitor default page origin is capacitor://localhost (scheme capacitor, hostname localhost) — [Capacitor, Configuration](https://capacitorjs.com/docs/config)
- Repo data facts (from project CLAUDE.md): export and sync inline the cover photos (L.withInlineCovers); import/restore move them back into IndexedDB; blob version 2; import rejects other versions.

### Inferences
- Path (a), export to Files then import: works offline, size is the only limit (covers inlined as data URLs make the file large). Loss risk: low if export is complete, but the PWA warns if the cover store failed to load. Verify before deleting the PWA: compare counts of books and entries, finished-book count, a date range, and a hash of the exported JSON re-exported from the new app after import.
- Path (b), paste sync key into new app and restore: the key (https address plus code) is the only secret needed; the Worker holds one encrypted blob per id. Covers travel inside the encrypted blob. Risk: restore replaces or three-way-merges depending on the app's flow; do an export from the PWA first, then restore, then compare counts. Because the sync client uses the same key, the PWA and new app can run in parallel through sync during transition (three-way merge exists).
- CORS: a Capacitor wrapper's fetch comes from Origin capacitor://localhost, so ALLOWED_ORIGINS needs that exact string added (alongside the github.io origin) (inference from exact-match code; the Origin value for capacitor://localhost in WKWebView is **unverified on device**). A native SwiftUI app using URLSession sends no browser Origin and is not subject to CORS at all, so no Worker change is needed. server.url keeps the github.io origin so no change.
- Sequence that loses nothing: (1) export from PWA and keep file; (2) ensure sync is up to date (lastOk recent); (3) install the wrapper, enter the key, restore; (4) compare counts and spot-check covers; (5) run both for a week; (6) only then remove the PWA from the Home Screen (removing it wipes its local data; the sync blob stays on the Worker for a year after the last upload per worker.js YEAR constant).
- For a native SwiftUI route, decode the same version-2 JSON (the data contract is validateBlob) and implement the HKDF/AES-GCM sync in CryptoKit; the format is documented in project CLAUDE.md, so reuse is feasible but is real work (M–L).

### Gaps
- No primary Apple page confirming iOS Home Screen web app storage isolation or WKWebsiteDataStore per-app isolation (fetch returned title or Mac Dock text only).
- Not tested: actual Origin header sent by a Capacitor 9 WKWebView, and whether the sync client's fetch needs extra ATS or CORS config.
- Size of a real export with inlined covers: not measured.

## 7. Route comparison (summary; estimates are mine)

### Takeaway
Staying a PWA costs nothing and needs no Mac; Capacitor adds a Mac, a yearly Xcode-driven upgrade and either weekly re-signing (free) or USD 99/yr (paid); SwiftUI costs the same account fees plus a rewrite.

### Cited Findings
- All account-fee and expiry facts above apply: free = weekly rebuild; paid = USD 99/yr.
- App Store builds must use Xcode 26+ since 2026-04-28 — [Apple, Upcoming requirements](https://developer.apple.com/support/upcoming-requirements/)

### Inferences
- PWA route: $0, no account, upkeep 1–3 h/yr, features already there: offline, sync, badge (setAppBadge already used). Remaining native-only gaps: widgets, Siri/App Intents, reliable reminders (Push or local notifications from background).
- Capacitor route: free tier $0 with weekly re-sign (about 26 h/yr of reminders and fiddling if done weekly, 10–15 min each, as estimate) or USD 99/yr for TestFlight with 90-day builds; effort for the shell M; plugins for badge/notifications are official (local-notifications) or community (badge); widgets need a native Swift extension, effort M–L, and App Groups (free per Apple table).
- Native SwiftUI route: effort L for a rewrite including sync crypto; paid program needed only for TestFlight/Push/iCloud.
- Recommendation basis: if the only need is a more durable icon badge or a widget, a wrapper plus widget on the free account is possible but costs a weekly chore; the paid account turns that into a 90-day or 1-year chore.

### Gaps
- No feature-by-feature classification (only-native / plugin / PWA) was requested in this scope; this note covers distribution, cost and migration only.
