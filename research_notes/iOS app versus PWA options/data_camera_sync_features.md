# iOS data, camera, sharing, audiobook, health and sync capabilities (state as of December 2026)

Context facts (checked): iOS 27 went public 2026-09-14; latest point release 27.2.1 (2026-11-09) per [Wikipedia IOS 27](https://en.wikipedia.org/wiki/IOS_27). WebKit blog lists "WebKit Features for Safari 27.2" ([blog](https://webkit.org/blog/18515/webkit-features-for-safari-27-2/)) and 27.1 ([blog](https://webkit.org/blog/18486/webkit-features-for-safari-27-1/)). Capacitor docs I fetched are the v9 docs ([storage guide](https://capacitorjs.com/docs/guides/storage)). Wikipedia is a secondary source for the iOS version; I found no Apple primary page for it.

Cross-cutting note on the paid account: Apple's own membership page says a free "Personal Team" gets App IDs and provisioning profiles that **expire after 7 days** (max 3 apps per device, 10 App IDs), so the app must be rebuilt and reinstalled weekly: [Compare memberships](https://developer.apple.com/support/compare-memberships/). Apple DTS says Personal Team "has significant limitations" and is for running from Xcode on your own devices: [forum 749011](https://developer.apple.com/forums/thread/749011). The per-capability free/paid table on [Supported capabilities (iOS)](https://developer.apple.com/help/account/reference/supported-capabilities-ios) did not survive my fetch (checkmarks are images), so every "free team cannot do X" below is **unverified from a primary source** unless stated.

## 1. Camera: ISBN barcode scanning, Live Text / page-number reading

### Takeaway
ISBN (EAN-13) scanning is a solved native feature: VisionKit DataScannerViewController (iOS 16+, A12 or later) or Vision barcode requests. In a Capacitor wrapper the official @capacitor/barcode-scanner plugin does it with no Swift. The web BarcodeDetector is still disabled by default in Safari, so the PWA cannot rely on it. Reading a page number from a photo is technically possible but is a poor fit.

### Cited Findings
- DataScannerViewController "scans the camera live video for text, data in text, and machine-readable codes"; iOS 16.0+; needs NSCameraUsageDescription; check isSupported and isAvailable first — [Apple doc](https://developer.apple.com/documentation/visionkit/datascannerviewcontroller)
- isSupported is true only on A12 Bionic or later; false on visionOS; Apple suggests UIRequiredDeviceCapabilities key iphone-ipad-minimum-performance-a12 if scanning is core — [isSupported](https://developer.apple.com/documentation/visionkit/datascannerviewcontroller/issupported)
- RecognizedDataType has barcode(symbologies:) taking VNBarcodeSymbology values (the doc example uses .qr, .ean13) and text(languages:textContentType:) — [RecognizedDataType](https://developer.apple.com/documentation/visionkit/datascannerviewcontroller/recognizeddatatype)
- VNBarcodeSymbology.ean13 exists and is not deprecated; VNDetectBarcodesRequest can also read EAN-13 from a still image — [VNBarcodeSymbology](https://developer.apple.com/documentation/vision/vnbarcodesymbology)
- Official Capacitor plugin @capacitor/barcode-scanner (built on OutSystems barcode libraries): needs Info.plist camera description; on iOS supports every format except MAXICODE and UPC_EAN_EXTENSION; "Apple Vision doesn't distinguish UPC_A from EAN_13" so either hint reads both — [Capacitor docs](https://capacitorjs.com/docs/apis/barcode-scanner)
- Community plugin @capacitor-mlkit/barcode-scanning (capawesome): "Unofficial", ML Kit based, 13 formats including EAN-13, iOS deployment target at least 15.5, CocoaPods only (no Swift Package Manager); the Google Barcode Scanner module install is an Android concern — [README](https://github.com/capawesome-team/capacitor-mlkit/tree/main/packages/barcode-scanning)
- Web BarcodeDetector in Safari: caniuse lists iOS 17.0 to 27.2 as "Disabled by default" (needs a manual feature flag) — [caniuse](https://caniuse.com/mdn-api_barcodedetector)
- WebKit standards position on Accelerated Shape Detection (issue 174): "support", closed 2024-04-30, scope "barcodes and faces" — [standards-positions #174](https://github.com/WebKit/standards-positions/issues/174). Support in principle, but not shipped by default through 27.2.
- WebKit retired its feature status page and points to MDN / caniuse — [webkit.org/status](https://webkit.org/status/#specification-shape-detection)
- Text recognition: VNRecognizeTextRequest iOS 13+ with recognitionLevel (accuracy/speed), recognitionLanguages, customWords — [Apple doc](https://developer.apple.com/documentation/vision/vnrecognizetextrequest); the newer Swift RecognizeTextRequest is iOS 18+ — [Apple doc](https://developer.apple.com/documentation/vision/recognizetextrequest)
- ImageAnalyzer (Live Text) iOS 16+, check ImageAnalyzer.isSupported — [Apple doc](https://developer.apple.com/documentation/visionkit/imageanalyzer)
- DataScanner can also recognise live text with a text content type (e.g. .URL) — same RecognizedDataType page above.

### Inferences
- Barcode: "only native code can do this" for a reliable live scan. Wrapper route: plugin, official (@capacitor/barcode-scanner), no extra Swift target. Effort S. Paid account: no for plugin and DataScanner themselves (camera needs no entitlement), but a wrapper needs a free-team install anyway (7-day re-sign) or a paid account for 1-year profiles. Reader sees: tap Scan in Add form, point at the back cover, title/author/pages fill via the existing Open Library lookup (Open Library has ISBN search; not verified here).
- Native SwiftUI route: DataScannerViewController via UIViewControllerRepresentable, effort S to M.
- PWA alternative without BarcodeDetector: getUserMedia plus a WASM/JS decoder (a DEV Community write-up exists on this, secondary: [dev.to](https://dev.to/ilhannegis/barcode-scanning-on-ios-the-missing-web-api-and-a-webassembly-solution-2in2)); this adds a dependency to a no-dependency app, effort M. So the PWA can "almost" do it, not natively.
- Page-number OCR: Vision/Live Text can OCR a photo, but the number sits in a margin or footer, the book needs photographing at an angle, and the reader types a number in two seconds. Feasible (effort M: crop to the bottom strip, filter digit-only candidates), not realistic as a daily flow. A "photo of the page" could instead be a useful DataScanner mode with live text filtered to digits (inference; unverified in practice). Recommend skip.

### Gaps
- Exact Safari 27.x BarcodeDetector flag name and whether it works in WKWebView inside a wrapper: only secondary search snippets; I did not open the MDN compat data.
- No test of OCR accuracy on page footers; no primary source for realism.
- Open Library ISBN lookup behaviour not re-verified in this task.

## 2. Share extension / Web Share Target

### Takeaway
A Share extension is native-only (a separate app-extension target, plus an App Group to hand data to the main app). The PWA cannot receive shares on iOS: Web Share Target is not Baseline and I found no evidence Safari ships it.

### Cited Findings
- MDN: manifest share_target is "not Baseline" ("does not work in some of the most widely-used browsers") and experimental — [MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/share_target)
- Share extensions declare supported data types via NSExtensionActivationRule keys in Info.plist, and receive attachments (links, images, text) through the extension context — [App Extension Programming Guide: Share](https://developer.apple.com/library/archive/documentation/General/Conceptual/ExtensibilityPG/Share.html) (archived guide; the page text I got did not cover the container-app hand-off)
- Sharing data between app and extension is done with an App Group container / shared UserDefaults suite — [Configuring app groups](https://developer.apple.com/documentation/xcode/configuring-app-groups) (the fetched text was generic; the specifics here are **unverified from the page**)
- Capacitor has no official share-extension guide: the guessed URL capacitorjs.com/docs/guides/ios-share-extension returned 404 (so I found none; absence only shows that URL does not exist).

### Inferences
- Classification: only native code (an extension target in Swift). A wrapper cannot do it through a plugin alone; you add a Share Extension target in Xcode, write ~50 lines of Swift that read the URL and write it into the App Group, and the web app reads it on launch via a small custom Capacitor plugin or Preferences with the group suite. Community plugins exist for this but I did not verify any, so none named.
- Reader sees: Share a bookshop or Open Library link from Safari, choose Reading Tracker, the Add form opens prefilled (needs parsing ISBN or work key from the URL, then lookup). Effort M for wrapper, M for native SwiftUI. Paid account: App Groups on a free team **unverified** (could not read the capability table); the extension target is also a second App ID counted against the free team limits of 10 App IDs and 3 apps per device (Compare memberships above).
- PWA: no. Fallback in the PWA is the existing paste-a-link or typed search.

### Gaps
- Safari support for Web Share Target on iOS 27 not confirmed from caniuse (my fetch returned the home page) or MDN's compat table (not rendered). Treat as "no support" with medium confidence: **unverified**.
- App Groups free-team availability: unverified.

## 3. Sync: CloudKit, iCloud KVS, iCloud Drive, SwiftData, browser second device, CryptoKit

### Takeaway
Everything iCloud needs the paid Developer Program (CloudKit and SwiftData-CloudKit explicitly; the rest very likely). The computer browser is the weak point: CloudKit JS exists but needs the native app's container and an Apple ID sign-in, so keeping the existing Worker is the lowest-risk way to keep browser sync. CryptoKit supports HKDF with SHA256 and AES-GCM, so a native app can speak the same protocol.

### Cited Findings
- CloudKit setup: "verify that your Apple Developer Program membership is active and has admin permissions"; the container is named after the bundle ID and cannot be deleted or renamed — [Enabling CloudKit](https://developer.apple.com/documentation/cloudkit/enabling-cloudkit-in-your-app)
- Private database data counts against the user's own iCloud storage quota — [CKContainer](https://developer.apple.com/documentation/cloudkit/ckcontainer)
- A valid iCloud account is needed to save user-specific data; CloudKit relies on network and offers minimal offline caching — [CloudKit overview](https://developer.apple.com/documentation/cloudkit)
- SwiftData sync: needs the iCloud capability ("requires an active Apple Developer account with admin permissions") and the Remote notifications background mode; `.unique` not supported, all relationships optional; use ModelConfiguration(cloudKitDatabase: .private(...)) — [SwiftData sync](https://developer.apple.com/documentation/swiftdata/syncing-model-data-across-a-persons-devices)
- NSUbiquitousKeyValueStore limits: 1 MB total, 1 MB per value, 1024 keys; exceeding a limit fails the write and posts a quota-violation change — [Apple doc](https://developer.apple.com/documentation/foundation/nsubiquitouskeyvaluestore)
- iCloud Drive / ubiquity container: FileManager url(forUbiquityContainerIdentifier:) needs the iCloud entitlements (icloud-container-identifiers, ubiquity-container-identifiers, icloud-services) — [Apple doc](https://developer.apple.com/documentation/foundation/filemanager/url(forubiquitycontaineridentifier:)) (fetched text was a summary, not the page body; **entitlement names unverified against the page**)
- CloudKit JS: the framework page is copyright 2026 and recommends the hosted CloudKit JS 2 at cdn.apple-cloudkit.com/ck/2/CloudKit.js; needs an existing CloudKit app with web services enabled; API token auth for a website, server-to-server key for the public database only — [CloudKit JS](https://developer.apple.com/documentation/cloudkitjs)
- The older CloudKit Web Services Reference is an archived document (last updated 2016) — [archive](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/index.html)
- CryptoKit HKDF<H: HashFunction> is RFC 5869, iOS 14+, with deriveKey(inputKeyMaterial:salt:info:outputByteCount:) and extract/expand — [HKDF](https://developer.apple.com/documentation/cryptokit/hkdf). The doc's own example uses HKDF<SHA256>.
- AES.GCM in CryptoKit: **not fetched**. I am confident it exists (CryptoKit AES.GCM.seal/open) but have no fetched primary page; mark **unverified**.
- Paid requirement for CloudKit: the Enabling CloudKit page requires an active Developer Program membership (link above). That a free Personal Team cannot use iCloud or Push is only from a search-result summary of Xcode errors, which I could not open, so it is **unverified** beyond the CloudKit page.

### Inferences
- Options table in words. (a) Keep the Worker: wrapper route = nothing to do (the web code already syncs); native SwiftUI route = reimplement the protocol with CryptoKit HKDF<SHA256> + AES.GCM plus the three-way merge in Swift, effort M to L (the merge and byte-exact id/token derivation must match, test with a shared vector file). Paid: no. Browser stays a second device. (b) CloudKit private DB or SwiftData+CloudKit: native-only, effort L, paid yes, browser needs CloudKit JS with an Apple ID sign-in and the app's container exposed through web services; I could not confirm CloudKit JS sign-in flow details or maintenance level beyond a 2026 copyright date, so treat the browser path as risky. SwiftData's CloudKit rules (optional relationships, no unique) conflict with the JSON blob model and the "one blob" three-way merge. (c) NSUbiquitousKeyValueStore: native-only, S to M, fits a blob only while it is under 1 MB (covers are in IndexedDB so the JSON alone may fit for years, but size growth is a hard failure mode), no browser access at all. (d) iCloud Drive document of the JSON: native-only M, no browser path. 
- Recommendation basis: the Worker already gives encrypted multi-device sync including the browser; iCloud options add nothing for the second device. Best used as an extra safety net: write the exported JSON into the app's iCloud Drive Documents folder or share-sheet export (paid for the iCloud entitlement).
- Wrapper note: Capacitor's web code can keep calling the same Worker with no change.

### Gaps
- AES.GCM page and Apple ID sign-in method names of CloudKit JS (page 404 on guessed URL).
- Per-capability free-team availability (iCloud, App Groups): table unreadable; unverified.
- Whether CloudKit JS is actively maintained in 2026: only the copyright year points to it.

## 4. Audiobooks and reading data from other apps

### Takeaway
No public API lets a third-party iOS app read what Apple Books, Audible, Spotify or others are playing, or read Books reading progress, goals, finished books or highlights. I found no framework doc that offers it; "absence" is the evidence below plus negative statements in the Apple docs. The practical route is manual logging (as now) or the apps' own exports.

### Cited Findings
- MPNowPlayingInfoCenter is described as "An object for setting the Now Playing information for media that your app plays"; the nowPlayingInfo getter is "the current Now Playing information for the default Now Playing info center"; the doc says the system or accessory displays it — [Apple doc](https://developer.apple.com/documentation/mediaplayer/mpnowplayinginfocenter). Nothing on reading other apps' info. A WatchKit forum report says the values set by the iOS app could not be read from the extension (only the search snippet; the thread was not opened) — [search result, unverified detail](https://developer.apple.com/forums/tags/media-player?page=2)
- MPNowPlayingSession is for the app's own AVPlayers — [Apple doc](https://developer.apple.com/documentation/mediaplayer/mpnowplayingsession)
- MPMusicPlayerController.systemMusicPlayer "controls the Music app's state" (Music app only); third-party apps "only have access to the device music library" — [Apple doc](https://developer.apple.com/documentation/mediaplayer/mpmusicplayercontroller)
- MPMediaLibrary is "an object that represents the state of synced media items on a device"; needs authorization (requestAuthorization) — [Apple doc](https://developer.apple.com/documentation/mediaplayer/mpmedialibrary)
- MPMediaType.audioBook exists ("The media item contains an audio book"), iOS 3+ — [Apple doc](https://developer.apple.com/documentation/mediaplayer/mpmediatype/audiobook); MPMediaItem has bookmarkTime ("time of the user's most recent interaction with the bookmark in the media item") — [Apple doc](https://developer.apple.com/documentation/mediaplayer/mpmediaitem/bookmarktime)
- Private MediaRemote framework: GitHub reports that macOS 15.4 made mediaremoted check the caller's entitlements and MRMediaRemoteGetNowPlayingInfo returns nil — [LyricFever #94](https://github.com/aviwad/LyricFever/issues/94) (macOS, not iOS; secondary). Private API means App Store rejection (general rule; not re-verified here).
- Audible: no official public API found; sources say none (Amazon developer forum, a 2026 DEV write-up) — [search results](https://forums.developer.amazon.com/questions/91310/audible-api.html), unofficial reverse-engineered libraries exist ([audible.cr](https://github.com/omarroth/audible.cr)); using them is against terms (inference).
- Apple Books data: no official API found; third-party projects read the Mac app's local SQLite files (py-apple-books) — [GitHub](https://github.com/vgnshiyer/py-apple-books). That works on macOS only, not iOS (sandbox; inference).
- Apple privacy export (privacy.apple.com): includes a list of items purchased or downloaded from Apple Books, not content — [Apple support](https://support.apple.com/en-us/HT208502) (via search snippet); I found no statement that reading progress or goals are included: **unverified**.
- Books app has "Set reading goals" in the iPhone guide, no export mentioned — [iPhone User Guide](https://support.apple.com/guide/iphone/read-books-iph) (page only listed the title).
- Shortcuts Books actions: I could not find or fetch a Books action list — **unverified**.
- Kindle: no source found for any public Kindle reading-progress API. **Unverified**.

### Inferences
- MPMediaQuery with audioBook mediaType: documented as synced library items (MPMediaLibrary text). Whether Apple Books audiobooks bought in the Books app appear in 2026, and whether bookmarkTime reflects Books progress, I could not confirm: **unverified**; it would need an on-device experiment. Even if yes it works only for Apple Books, needs a media library permission and is not a third-party-app view of Audible or Spotify.
- Classification: "no public API; cannot be done by anyone" for other apps' playback. Feature as manual logging stays "the PWA can already do this". Effort for on-device MPMediaQuery experiment: S. Paid: not for MediaPlayer (not verified).
- Reader sees: nothing automatic; keep typing minutes (or maybe import a CSV/export from Libby/StoryGraph/Goodreads, not researched).

### Gaps
- No Apple engineer forum statement found saying "you cannot read other apps' Now Playing" (my forum searches returned unrelated threads). The proof is the doc wording plus absence in the framework.
- Shortcuts Books actions, App Intents donated by Books, privacy.apple.com contents for reading progress: unverified.
- Libro.fm, Spotify audiobooks: not researched (Spotify has its own web API, not checked).

## 5. HealthKit and Screen Time

### Takeaway
HealthKit has no reading type; mindfulSession can store a timed session but it would label reading as mindfulness, a stretch. Screen Time APIs can measure app usage only inside a sandboxed report extension and need an Apple-approved entitlement, so they are not a fit. Verdict for both: not worth it.

### Cited Findings
- HKCategoryTypeIdentifier list (fetched): mindfulSession and sleepAnalysis under "Mindfulness and sleep", no reading identifier — [HKCategoryTypeIdentifier](https://developer.apple.com/documentation/healthkit/hkcategorytypeidentifier)
- mindfulSession: category sample, use HKCategoryValue.notApplicable; iOS 10+ — [Apple doc](https://developer.apple.com/documentation/healthkit/hkcategorytypeidentifier/mindfulsession)
- HKStateOfMind: iOS 18+, records mood (valence, labels, associations) — [Apple doc](https://developer.apple.com/documentation/healthkit/hkstateofmind)
- HealthKit needs the HealthKit capability; entitlement keys com.apple.developer.healthkit and ...healthkit.access; usage strings NSHealthShareUsageDescription — [Setting up HealthKit](https://developer.apple.com/documentation/healthkit/setting-up-healthkit); the page does not state the account type needed.
- DeviceActivity monitors application, category and website activity; the report extension "runs in a sandbox. This sandbox prevents your extension from making network requests or moving sensitive content outside the extension's address space" — [DeviceActivity](https://developer.apple.com/documentation/deviceactivity), [DeviceActivityReport](https://developer.apple.com/documentation/deviceactivity/deviceactivityreport)
- Family Controls: authorization for individual accounts via a biometric prompt; "While at least one app is authorized on a device, the user can't sign out of iCloud" — [Family Controls](https://developer.apple.com/documentation/familycontrols)
- Distribution requires the Account Holder to request com.apple.developer.family-controls for the app and each extension, via the Capability Requests tab or a request form, and Apple reviews it — [Requesting the Family Controls entitlement](https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement). The page does not say whether development use needs a request. A forum thread shows a 2026 request with no reply for months — [forum 818553](https://developer.apple.com/forums/thread/818553) (title only).

### Inferences
- HealthKit mindful minutes: native-only, wrapper needs a native plugin (community Capacitor HealthKit plugins exist but I verified none), effort S to M, paid account very likely yes (**unverified**). Reader sees reading minutes in Apple Health as "Mindfulness"; it pollutes mindful-minute stats and Apple's categories are for meditation. Legit only if the reader wants it. I'd rank it low.
- Screen Time: DeviceActivityReport can show total time in Books/Kindle/Audible inside the extension's own view but the data cannot leave to the app (sandbox), so pages or minutes could not feed the daily goal. Time spent in an app is not reading (a player left on). Effort L, paid yes for distribution; free-team development use is **unverified**. Verdict: no.

### Gaps
- Whether free personal teams can enable HealthKit or Family Controls: not confirmed from a primary source.
- Exact sentence on DeviceActivity data leaving the extension beyond network and "sensitive content" wording.

## 6. Data safety: sandbox, PWA storage, WKWebView storage, mitigation

### Takeaway
Native files in Documents or Library/Application Support are backed up by default and survive updates; a PWA's data lives in Safari-managed storage with no backup guarantee. Inside a wrapper, localStorage/IndexedDB is persistent but Capacitor itself says to treat it as transient, so mirror the JSON blob to a native file or Preferences.

### Cited Findings
- Capacitor storage guide verbatim: "Local Storage can be used for small amounts of temporary data, such as a user id, but must be considered transient" and "The same can be said for IndexedDB at least on iOS"; the OS may reclaim web view storage when space is low; "Capacitor comes with a native Preferences API that avoids the eviction issues above, but is meant for small amounts of data." — [Capacitor storage guide](https://capacitorjs.com/docs/guides/storage)
- Preferences uses UserDefaults on iOS; "Mobile OSs may periodically clear data set in window.localStorage, so this API should be used instead."; "Stored data is cleared if the app is uninstalled."; needs a PrivacyInfo.xcprivacy entry for NSPrivacyAccessedAPICategoryUserDefaults (reason CA92.1) — [Preferences API](https://capacitorjs.com/docs/apis/preferences)
- Filesystem plugin on iOS: Documents = app documents directory for user-generated content; Data uses Documents; Library uses Library; LibraryNoCloud is excluded from cloud backup; to show files in the Files app set UIFileSharingEnabled and LSSupportsOpeningDocumentsInPlace to YES — [Filesystem API](https://capacitorjs.com/docs/apis/filesystem)
- Backup rules (iOS): Documents/ backed up; Library/ except Caches backed up, including Application Support and Preferences; Library/Caches and tmp not; the guide advises excluding re-creatable files — [File System Programming Guide](https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html) (archived guide)
- iCloud Backup: "periodically creates a backup of the user's device, including your app's data"; tmp and Library/Caches excluded by default; non-purgeable data backed up unless marked; isExcludedFromBackup is only guidance — [Optimizing your app's data for iCloud Backup](https://developer.apple.com/documentation/foundation/optimizing-your-app-s-data-for-icloud-backup)
- WKWebsiteDataStore.default() "stores data persistently to disk" and retains web state between sessions — [Apple doc](https://developer.apple.com/documentation/webkit/wkwebsitedatastore/default())
- ITP: 7-day cap deletes script-writable storage (IndexedDB, LocalStorage, SessionStorage, service worker registrations and caches) after seven days of Safari use without interaction; home-screen web apps "have their own counter of days of use" and are expected to be exempt — [WebKit blog](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/). The tracking-prevention page does not mention WKWebView apps — [webkit.org/tracking-prevention](https://webkit.org/tracking-prevention/). One GitHub thread says the cap hits browser tabs, not home-screen apps, consistent with the blog.
- Search found no authoritative source on whether ITP's cap applies inside a native app's WKWebView — [search results](https://bugs.webkit.org/show_bug.cgi?id=140201) (unopened).

### Inferences
- Deleting the home-screen icon removes the PWA's data (the owner's notes already record it; Apple primary source not found: **unverified**). Whether PWA data is in the device backup: **unverified**.
- WKWebView data location (Library/WebKit/WebsiteData, inside Library so backed up by the rule above) is **unverified**; only a third-party macOS project shows the path pattern ~/Library/WebKit/<bundle>/WebsiteData/ ([clients-browser](https://github.com/alisamadiii/clients-browser)).
- Recommended mitigation: on every save (the code already has a store.js hook for saved) write the JSON blob to a file in Application Support via @capacitor/filesystem (or Preferences up to small size) and restore from it if localStorage is empty on launch; also keep the JSON export to Files/iCloud Drive via the share sheet. Effort S to M. Paid: no. Native SwiftUI route stores JSON in Application Support (backed up, survives updates, deleted with the app; offloading keeps data per general Apple behaviour: **unverified here**).
- Free-team sideload caution: the 7-day profile expiry means the app stops launching until reinstalled; reinstalling over the same bundle ID should keep data but I did not verify; export first.

### Gaps
- Whether the 7-day cap applies in app WKWebViews: no primary source.
- Offload behaviour, PWA backup inclusion, and icon-removal data deletion: no primary source fetched.
