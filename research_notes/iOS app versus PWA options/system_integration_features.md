# iOS system-integration features for the reading tracker (state as of 2026-12-06)

Method note: Apple documentation pages were read as JSON from developer.apple.com/tutorials/data/documentation/... (same text as the human page; the human URL is cited). The WebFetch summariser returned only page titles for several Apple pages and filled in "general knowledge"; none of that filler is cited here. Plugin dates come from the npm registry and the GitHub API (queried 2026-12-06). Secondary sources are labelled. Anything not confirmed from a primary source is marked **unverified**.

Free-account burden applies to every native route: a free account gets provisioning that expires after 7 days, up to 3 devices, 10 App IDs and 3 apps per device ([Choosing a Membership](https://developer.apple.com/support/compare-memberships/), as extracted by WebFetch). Whether the widget/watch extension targets count toward the "3 apps" is **unverified**.

## 0. Where the platform is now (what is "current" in December 2026)

### Takeaway
iOS 27 is the current release (27.2 shipped, 27.3 in beta); Safari 27 and Capacitor 9 (needs Xcode 27) are current. For this feature list the notable 2026 changes are the XL widget size, long-running App Intents, a Siri "schema/skills" stack (preview) and Capacitor 9 plugin releases.

### Cited Findings
- Apple lists "iOS & iPadOS 27", "27.2" and "27.3 Beta 3" release notes, so 27.x is current — [Apple iOS & iPadOS release notes](https://developer.apple.com/documentation/ios-ipados-release-notes). The 2026-09-14 public release date is from secondary sources only — [MacRumors](https://www.macrumors.com/2026/09/13/ios-27-release-date-time-zones/); treat as unverified from a primary source.
- Safari 27 / WebKit 27.0 exist — [Safari 27 Release Notes](https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes), [WebKit features for Safari 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/). The Safari 27 release-notes text I extracted has nothing on the Vibration API, Badging API, Web Push or scheduled notifications; WebKit's posts mention Service Worker static routing and Cookie Store maxAge — [WWDC26 WebKit post](https://webkit.org/blog/17967/news-from-wwdc26-webkit-in-safari-27-beta/).
- WidgetKit, iOS 27: the "system extra large portrait" family is new on iPhone/iPad (iOS 27.0); configurable widgets can be configured in place and tinted — [WidgetKit foundations, session 277](https://developer.apple.com/videos/play/wwdc2026/277/), [API page](https://developer.apple.com/documentation/widgetkit/widgetfamily/systemextralargeportrait).
- App Intents, WWDC26: LongRunningIntent (beyond the default 30 s, progress as a Live Activity), CancellableIntent, ExecutionTargets (.main, .appIntentsExtension, .widgetKitExtension), RelevantEntities, EntityCollection, SyncableEntity, native Duration picker, @UnionValue — [session 345](https://developer.apple.com/videos/play/wwdc2026/345/).
- iOS 26 added supportedModes and deprecated openAppWhenRun; openAppWhenRun true errors if the intent runs in an app extension — [supportedModes](https://developer.apple.com/documentation/appintents/appintent/supportedmodes), [openAppWhenRun](https://developer.apple.com/documentation/appintents/appintent/openappwhenrun).
- Siri / Apple Intelligence: App Schemas (system-defined intent/entity shapes per domain), View Annotations API, App Intents Testing framework — [WWDC26 Apple Intelligence guide](https://developer.apple.com/wwdc26/guides/apple-intelligence/), [session 240](https://developer.apple.com/videos/play/wwdc2026/240/). "App skills" (multi-step orchestration) are a Siri AI Developer Preview; Apple says the API and behaviour may change — [Orchestrating complex actions with app skills](https://developer.apple.com/documentation/appintents/orchestrating-complex-actions-with-app-skills/).
- Capacitor 9: iOS 16+ supported, Xcode 27.0+ required — [Capacitor iOS docs](https://capacitorjs.com/docs/ios). @capacitor/core latest 9.1.0 (2026-12-04) — [npm registry](https://registry.npmjs.org/@capacitor%2Fcore).
- Live Activities docs now mention iPhone 18 Pro showing two simultaneous Dynamic Island activities, and activities in the Mac menu bar, on a paired Watch and in CarPlay — [Displaying live data with Live Activities](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities).

### Inferences
- Capacitor 9 needs Xcode 27, so a Mac on a compatible macOS is required; the PWA route needs none of this.

### Gaps
- Apple's iOS 27 device-support list was not read (secondary sources disagree on details).
- No primary list of Safari 27 changes to home-screen web apps beyond the items above.

## 1. WidgetKit: Home Screen, Lock Screen (accessory), StandBy; refresh budget; day rollover

### Takeaway
Classification: **only native code can do this** (a WidgetKit extension in Swift/SwiftUI is unavoidable). A wrapper helps only with the data bridge: community plugin capacitor-widget-bridge 9.0.0 (2026-12-02, 56 stars, active) writes strings to App Group UserDefaults and reloads timelines. For this reader: a small/medium widget and a Lock Screen ring showing "today 6/10 pages, streak 12, current book". Effort **M**. Paid program: not required by the capability table (App Groups are on the free tier); 7-day re-signing applies.

### Cited Findings
- Widgets render in a separate process; the extension is not continually active, so content comes from a timeline — [Keeping a widget up to date](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date), [session 277](https://developer.apple.com/videos/play/wwdc2026/277/).
- Budget: dynamic, a 24-hour window tuned to usage (not exactly midnight); a frequently viewed widget typically gets 40 to 70 refreshes a day (about every 15 to 60 minutes); entries should be at least about 5 minutes apart; a few days of learning — [Keeping a widget up to date](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date).
- Reloads that do not count against the budget: containing app in foreground; the widget performing an App Intent (button/toggle tap); animations; locale and Dynamic Type changes. In StandBy the system refreshes at a system-defined rate not counted against the budget — same page.
- Day rollover: Apple documents no "day changed" event. The mechanism is dated timeline entries plus a reload policy; session 277's schedule widget uses the afterDate policy "at the end of the day to recalculate" — [session 277](https://developer.apple.com/videos/play/wwdc2026/277/). Apple advises generating a timeline for as many future dates as possible — [Keeping a widget up to date](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date).
- Lock Screen and Watch accessory widgets are the same WidgetKit code (accessory families, iOS 16.0) — [Creating accessory widgets and watch complications](https://developer.apple.com/documentation/widgetkit/creating-accessory-widgets-and-watch-complications), [accessoryCircular](https://developer.apple.com/documentation/widgetkit/widgetfamily/accessorycircular).
- App Groups let an app and its extensions share a container and shared UserDefaults — [Configuring app groups](https://developer.apple.com/documentation/xcode/configuring-app-groups). The capability table (read from the page HTML) shows App Groups, Background modes and Keychain sharing available to the free "Apple Developer" tier, and Push, Siri, Time Sensitive Notifications and iCloud/CloudKit not — [Supported capabilities (iOS)](https://developer.apple.com/help/account/reference/supported-capabilities-ios), [watchOS](https://developer.apple.com/help/account/reference/supported-capabilities-watchos). Community reports disagree on whether a Personal Team really provisions App Groups; none is primary, so unverified in practice.
- Capacitor: capacitor-widget-bridge stores strings readable by the widget via UserDefaults(suiteName:) and reloads timelines; you still create the WidgetKit extension in Xcode and enable the same App Group on both targets; Capacitor 9 / iOS 16+ — [README](https://github.com/kisimediaDE/capacitor-widget-bridge), v9.0.0 published 2026-12-02 per [GitHub API](https://api.github.com/repos/kisimediaDE/capacitor-widget-bridge/releases/latest). Alternative: @capgo/capacitor-widget-kit 9.0.1 (2026-12-05; vendor-run, SVG-template widgets, 11 stars) — [repo](https://github.com/Cap-go/capacitor-widget-kit); its maintenance claims are vendor statements.
- Capacitor's official @capacitor/preferences uses UserDefaults on iOS; its docs do not mention App Groups, so it is not the bridge — [Preferences API](https://capacitorjs.com/docs/apis/preferences).

### Inferences
- Widgets cannot read WKWebView localStorage: the web app must push a small summary (today's date, pages today, goal, streak, current book) to the App Group on every save (the app already has a hooks.saved point). Store the summary's date so the widget shows 0 when it is not today, and add a timeline entry at the next start of day so rollover renders without a reload.
- Computing streak in Swift duplicates logic.js; sending precomputed numbers from JS avoids that but goes stale if the app is not opened (e.g. a streak that breaks overnight).
- Route (2), a native SwiftUI app with the JSON in the App Group, shares logic in Swift and is cleaner for widgets than route (1).

### Gaps
- No published numeric budget for accessory/StandBy beyond the general numbers.
- Whether a free Personal Team provisions App Groups for an extension: no primary confirmation beyond the capability table.

## 2. Interactive widgets (Button/Toggle with App Intents): one-tap page logging

### Takeaway
Classification: **only native code can do this**. The write lands in the App Group, not in the web view's localStorage, so the wrapper route needs a pending-queue merge on next app open. For this reader: a "+10 pages" button on the widget. Effort **M to L**. Paid program: not required by capability (iOS 17+).

### Cited Findings
- Widgets and Live Activities can include buttons and toggles "to offer app functionality without launching the app"; on a locked device they are inactive until the person authenticates — [Adding interactivity to widgets and Live Activities](https://developer.apple.com/documentation/widgetkit/adding-interactivity-to-widgets-and-live-activities).
- A plain AppIntent used by a widget runs in the widget extension process by default; it runs in the app's process if openAppWhenRun is true or the intent conforms to LiveActivityIntent, AudioPlaybackIntent and similar; add the intent to both widget and app targets — same page. WWDC26 adds ExecutionTargets to choose .widgetKitExtension explicitly — [session 345](https://developer.apple.com/videos/play/wwdc2026/345/).
- Parameters need preset values: widgets do not resolve intent parameters — same page.
- When perform() returns, the system reloads the timeline; Apple tells you to finish storing data (with await) before returning. A button or toggle interaction always guarantees a timeline reload — same page. Button taps do not count against the reload budget — [Keeping a widget up to date](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date).
- Button(intent:) is iOS 17.0 — [SwiftUI Button init(intent:label:)](https://developer.apple.com/documentation/swiftui/button/init(intent:label:)).
- Session 277 recommends exposing the most important action, with a reading-log widget (policy never, refreshes on interaction) as its example — [session 277](https://developer.apple.com/videos/play/wwdc2026/277/).
- Contradicted: a search snippet claimed widget extensions are read-only on the App Group; Apple's page above says perform() runs in the extension and should store data before returning, which implies writes work. I did not test writes — [forum thread 796181](https://developer.apple.com/forums/thread/796181) is the snippet's origin (not read in full).

### Inferences
- The intent can run while the app is not running, so it can only write to App Group storage. It cannot call JavaScript or touch localStorage. Pattern: the intent appends {id, bookId, date, pages} to a pending queue; the widget shows an optimistic total; the web app drains the queue on Capacitor's resume event (the App plugin exposes resume/appStateChange — [App API](https://capacitorjs.com/docs/apis/app)) and merges it via logEntry.
- Until the app next opens, localStorage, the sync server and the computer browser do not see the tap. Because "Read = position minus previous entry" in this app, the intent must write a target page, so the current page of the book must be mirrored to the App Group too.
- Give each queued tap an id so replay on merge cannot double-log.
- Route (2) removes the problem: the intent writes the real blob.

### Gaps
- No Apple statement on widget intents on the Lock Screen beyond "inactive until authenticated".

## 3. Live Activities / Dynamic Island: reading session timer

### Takeaway
Classification: **a wrapper can do this through a community plugin, but a native widget-extension target is still required**. Plugins: capacitor-live-activity 9.0.0 (kisimediaDE, 2026-12-02, 46 stars, community) and @capgo/capacitor-live-activities 2.0.0 (2026-12-01, JSON layout, vendor-run). For this reader: tap Start reading, a timer sits on the Lock Screen and Dynamic Island, Finish asks for the page reached. Effort **M**. Paid program: not required (local start needs no push); iOS 16.1+.

### Cited Findings
- Activity API is iOS 16.1+; LiveActivityIntent is iOS 17.0 — [Activity](https://developer.apple.com/documentation/activitykit/activity), [LiveActivityIntent](https://developer.apple.com/documentation/appintents/liveactivityintent).
- A Live Activity is started "in your app's code while the app is in the foreground" with Activity.request; push is optional — [Displaying live data with Live Activities](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities). Devices on iOS 17.1 and earlier cannot start with push — [ActivityKit push notifications](https://developer.apple.com/documentation/activitykit/starting-and-updating-live-activities-with-activitykit-push-notifications).
- Duration: up to 8 hours, then the system ends it and removes it from the Dynamic Island; it may stay on the Lock Screen up to 4 more hours (12 hours maximum) — same Live Activities page.
- A Live Activity cannot access the network or location; static plus dynamic data is capped at 4 KB combined; Info.plist needs the Supports Live Activities key — same page.
- Starting can fail if the device has reached its limit of active and scheduled activities — same page. A scheduled start (iOS 26.0) exists — [Activity.request(... start:)](https://developer.apple.com/documentation/activitykit/activity/request(attributes:content:pushtype:style:alertconfiguration:start:)).
- Capacitor: capacitor-live-activity requires adding a Widget Extension in Xcode and a GenericAttributes.swift in the widget target; README lists a scheduled start for iOS 26 — [README](https://github.com/kisimediaDE/capacitor-live-activity), version from [npm registry](https://registry.npmjs.org/capacitor-live-activity). ludufre/capacitor-live-activities is at 8.0.0 (2026-05-30), not on Capacitor 9 — [repo](https://github.com/ludufre/capacitor-live-activities).

### Inferences
- A session timer needs no frequent updates if the SwiftUI view uses a system-rendered timer text counting from a start date; the Apple page for that API was not extractable, so unverified here.
- 8 hours is not a problem for reading sessions.
- Ending the activity requires the app or an intent; the page count reaches JS only through the plugin's callbacks.

### Gaps
- Live Activity update-rate budget numbers were not found.
- Whether a Finish button can open a JS route without extra native code: not tested.

## 4. Control Center controls (ControlWidget) and the Action button

### Takeaway
Classification: **only native code can do this** (a ControlWidget in the widget extension plus an App Intent); no Capacitor plugin found. For this reader: a Control Center, Lock Screen or Action-button control that opens the Log sheet or adds a fixed number of pages. Effort **S to M** once the widget extension exists. Paid program: not required by the capability table.

### Cited Findings
- Controls perform an action, open the app to a view, or open a locked camera capture extension, from Control Center, the Lock Screen and the Action button; they are buttons or toggles, can require device authentication, and reload via WidgetCenter — [Creating controls to perform actions across the system](https://developer.apple.com/documentation/widgetkit/creating-controls-to-perform-actions-across-the-system).
- Controls are built with SwiftUI, loaded from the widget extension, with values from a provider that can read a shared data source — same page.
- iOS 18 as the minimum for ControlWidget: Apple's JSON carried no platform field; the iOS 18 requirement is from secondary posts such as [theswift.dev](https://www.theswift.dev/posts/control-center-widgetkit-toggle/) — **unverified from Apple here**.
- Action-button hardware requirement (iPhone 15 Pro and later) was not read from Apple — **unverified**.

### Inferences
- A control that opens the app needs an OpenIntent-style intent in both targets; one that logs pages writes the same App Group queue as section 2.

### Gaps
- No primary page for exact ControlWidget availability or Action-button hardware.
- No Capacitor plugin for controls found.

## 5. Local notifications: daily reminder, streak-at-risk nudge, no server

### Takeaway
Classification: **a wrapper can do this through an official plugin, no extra native target**: @capacitor/local-notifications 9.0.0 (2026-11-30). The PWA cannot schedule local notifications (only server-sent Web Push). For this reader: a 20:00 "keep your streak" nudge cancelled once the goal is met. Effort **S**. Paid program: **not required** (local notifications need no capability listed; the paid-only ones are Push and Time Sensitive).

### Cited Findings
- Capacitor plugin: schedule with at, repeats, on and every; a badge option; schedule requests permission since 8.3.0; iOS options include threadIdentifier and interruptionLevel; timeSensitive needs the Time Sensitive capability — [Local Notifications API](https://capacitorjs.com/docs/apis/local-notifications). The plugin moved to its own repo from 8.3.0; GitHub latest release v8.3.1 (2026-08-19), npm latest 9.0.0 — [repo](https://github.com/ionic-team/capacitor-local-notifications), [npm registry](https://registry.npmjs.org/@capacitor%2Flocal-notifications).
- 64 limit: an Apple engineer states a limit of 64 simultaneous pending notification requests per app, a system limit with no way around it — [Apple Developer Forums thread 811171](https://developer.apple.com/forums/thread/811171). Capacitor's page does not mention the 64 limit. Which 64 are kept is not stated (unverified).
- Native repeating trigger: UNCalendarNotificationTrigger(dateMatching:repeats:) repeats at a specific time, e.g. every morning at 8:30 — [UNCalendarNotificationTrigger](https://developer.apple.com/documentation/usernotifications/uncalendarnotificationtrigger). Cancel pending requests with removePendingNotificationRequests — [archived guide](https://developer.apple.com/library/archive/documentation/NetworkingInternet/Conceptual/RemoteNotificationsPG/SchedulingandHandlingLocalNotifications.html).
- Web Push for home-screen web apps needs the Push, Notifications and Service Worker APIs together, a user gesture for permission, and no Apple Developer membership; the article describes only push-delivered notifications — [WebKit: Web Push for Web Apps on iOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/). Declarative Web Push (iOS 18.4) still shows notifications on push arrival — [Meet Declarative Web Push](https://webkit.org/blog/16535/meet-declarative-web-push/).
- Push notifications and Time Sensitive Notifications are not on the free tier — [Supported capabilities (iOS)](https://developer.apple.com/help/account/reference/supported-capabilities-ios).

### Inferences
- Daily reminder: one repeating calendar trigger works. Streak nudge: avoid a repeating trigger (it fires on days the goal is met). Schedule one-shot nudges for the next N days (N well below 64, e.g. 7), cancel today's when the goal is met (on save), and reschedule on every open and resume. If the app is not opened for N days the nudges stop.
- A goal met on the computer (via sync) cannot cancel the phone's nudge until the app opens or syncs; a server push would fix that but the project has no push server.
- The PWA's only no-server path is none; Web Push would need a sender (the existing Worker could be extended, which is added scope).

### Gaps
- Kept-versus-dropped behaviour above 64 on iOS 27 not confirmed.

## 6. Haptics

### Takeaway
Classification: **a wrapper can do this through an official plugin, no extra native target**: @capacitor/haptics 9.0.0 (2026-11-30); the PWA can only partly do it. For this reader: a success tick when a log saves. Effort **S**. Paid program: not required.

### Cited Findings
- Plugin API: impact (Heavy/Medium/Light), notification (Success/Warning/Error), vibrate, selectionStart/Changed/End; no-ops on devices without a Taptic Engine — [Haptics API](https://capacitorjs.com/docs/apis/haptics); version from [npm registry](https://registry.npmjs.org/@capacitor%2Fhaptics). Native classes: UIFeedbackGenerator (iOS 10) with impact, selection and notification subclasses — [UIFeedbackGenerator](https://developer.apple.com/documentation/uikit/uifeedbackgenerator); Core Haptics (iOS 13) — [Core Haptics](https://developer.apple.com/documentation/corehaptics); SwiftUI sensoryFeedback (iOS 17) — [sensoryFeedback](https://developer.apple.com/documentation/swiftui/sensoryfeedback).
- Vibration API: MDN browser-compat data lists Safari and Safari iOS version_added false — [mdn/browser-compat-data Navigator.json](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/Navigator.json). This matches the project's own gotcha.
- input type=checkbox switch shipped in Safari 17.4 as a native switch — [WebKit 17.4 features](https://webkit.org/blog/15063/webkit-features-in-safari-17-4/). WebKit's post does not mention haptics. Third-party posts say toggling it gives a haptic tick on iPhone, with disagreement on 17.4 versus iOS 18 — **unverified**, secondary only.

### Inferences
- A hidden switch toggled by script is a known PWA workaround but depends on undocumented behaviour.

### Gaps
- No primary source for haptics from a programmatically toggled switch.

## 7. App Intents, Shortcuts, Siri, Spotlight, Focus filters

### Takeaway
Classification: **only native code can do this** (App Intents are Swift in the app target); community plugin @capgo/capacitor-app-intents 9.0.0 (2026-12-01, vendor-run, 1 star) generates a generic dispatch intent that calls back into JavaScript, which only works while the web view is alive. For this reader: "Log 20 pages in my book" from Siri, Shortcuts or Spotlight, with books as searchable entities. Effort **M** for basic App Shortcuts, **L** for entity queries, Spotlight and schemas. Paid program: no listed capability for App Intents (the legacy Siri capability is paid-only); whether App Shortcuts need it is **unverified**.

### Cited Findings
- App Intents expose actions and content to Siri, Spotlight, widgets and Shortcuts — [Getting started with App Intents](https://developer.apple.com/documentation/appintents/getting-started-with-the-app-intents-framework).
- App Shortcuts (iOS 16.0): declared in code through an AppShortcutsProvider, available once the app is installed, with spoken phrases and preconfigured parameters — [App Shortcuts](https://developer.apple.com/documentation/appintents/app-shortcuts), [AppShortcutsProvider](https://developer.apple.com/documentation/appintents/appshortcutsprovider).
- Spotlight: entities adopting IndexedEntity (iOS 18.0) are included in the Spotlight index and discoverable by Apple Intelligence — [IndexedEntity](https://developer.apple.com/documentation/appintents/indexedentity); CSSearchableIndex.indexAppEntities is iOS 18.0 — [API](https://developer.apple.com/documentation/corespotlight/cssearchableindex/indexappentities(_:priority:)). EntityStringQuery is the fallback when data is too large or volatile to index — [session 240](https://developer.apple.com/videos/play/wwdc2026/240/).
- Focus filters: SetFocusFilterIntent (iOS 16.0) adapts app behaviour when a Focus changes — [SetFocusFilterIntent](https://developer.apple.com/documentation/appintents/setfocusfilterintent).
- Siri changes: App Schemas via @AppIntent(schema:) and @AppEntity(schema:). Session 240 names the Messages domain, cites mail and photos as examples and mentions no books or reading domain; the schema-domains page was not extractable, so a books/reading domain is **unverified** — [session 240](https://developer.apple.com/videos/play/wwdc2026/240/), [session 343](https://developer.apple.com/videos/play/wwdc2026/343/). Session 343's examples all use schemas and do not say whether non-schema custom intents are reachable by the new Siri. Siri AI needs Apple Intelligence devices (secondary: Macworld says iPhone 15 Pro or later).
- Intents can run in the app, an App Intents extension or the widget extension (ExecutionTargets) — [session 345](https://developer.apple.com/videos/play/wwdc2026/345/). supportedModes (iOS 26) controls foreground/background — [API](https://developer.apple.com/documentation/appintents/appintent/supportedmodes).
- Capacitor: native Swift goes in the app target as a custom plugin (CAPPlugin) — [Custom native iOS code](https://capacitorjs.com/docs/ios/custom-code). @capgo/capacitor-app-intents supports Siri phrases, Shortcuts, Spotlight and entity parameters, with a generic dispatch intent for iOS 16+; its app-skills support needs the iOS 27.3 SDK (beta) — [README](https://github.com/Cap-go/capacitor-app-intents).

### Inferences
- For "log 20 pages of my book" the robust design is an AppIntent with a BookEntity parameter and an Int parameter that writes to the App Group queue (section 2) and returns a spoken result, running in the background. A design that calls into JS needs a live web view, unreliable from a cold background launch (unverified here).
- Book entities need a native-readable book list: the same mirrored summary as widgets.
- Apple Intelligence Siri integration is beyond what a one-user personal app needs; classic App Shortcuts phrases are enough.

### Gaps
- No primary source on whether App Shortcuts need the paid Siri capability.
- Existence of a books/reading App Schema domain.

## 8. Apple Watch: complication, quick logging

### Takeaway
Classification: **only native code can do this**: a separate watchOS app target and widget extension; web code cannot host the watch UI. Effort **L**. Paid program: a free Personal Team can reportedly install a watch app (secondary), but iCloud/CloudKit is not on the free tier, so only WatchConnectivity remains.

### Cited Findings
- WidgetKit complications replace ClockKit: add a watchOS app target and a watchOS widget extension; accessory widgets appear on the iPhone Lock Screen and as complications and Smart Stack widgets on Watch — [Creating accessory widgets and watch complications](https://developer.apple.com/documentation/widgetkit/creating-accessory-widgets-and-watch-complications).
- WatchConnectivity (iOS 9 / watchOS 2) transfers small data or files between an iPhone app and its paired watch app and can trigger a complication update — [WatchConnectivity](https://developer.apple.com/documentation/watchconnectivity).
- Free-tier capabilities for watchOS: App Groups, Background modes, HealthKit and Keychain sharing yes; Push and Siri no — [Supported capabilities (watchOS)](https://developer.apple.com/help/account/reference/supported-capabilities-watchos). iCloud/CloudKit is not marked free on iOS — [Supported capabilities (iOS)](https://developer.apple.com/help/account/reference/supported-capabilities-ios).
- Interactive Button(intent:) is available on watchOS 10 — [Button init(intent:label:)](https://developer.apple.com/documentation/swiftui/button/init(intent:label:)).
- Free Personal Team watch install: only secondary project guides, same 7-day expiry and App ID limits (for example [heartdrive README](https://github.com/EricBriscoe/heartdrive)); **unverified**.

### Inferences
- Watch quick-log needs data on the watch: the phone pushes a summary through WCSession; watch taps message back; the phone app (web view) must be alive to merge. Without paid CloudKit there is no phone-independent path.
- A watch app adds a SwiftUI codebase, more App IDs against the free limit of 10, and needs a paired Watch to debug.

### Gaps
- No primary source that a Capacitor project can include a watch target; it would be a standard Xcode target alongside (inferred).

## 9. App icon badge from native code, midnight update without push

### Takeaway
Classification: **a wrapper can do this through plugins, no extra native target**; the PWA already sets the badge but only while open. A scheduled local notification carrying badge can set the icon number at 00:00 with no push and no server. Effort **S**. Paid program: not required.

### Cited Findings
- UNMutableNotificationContent.badge is "the number to apply to the app's icon when the notification arrives"; ignored if the app is not authorised for badges; 0 removes, nil leaves unchanged — [badge](https://developer.apple.com/documentation/usernotifications/unmutablenotificationcontent/badge).
- UNUserNotificationCenter.setBadgeCount (iOS 16.0) sets the count from running code — [setBadgeCount](https://developer.apple.com/documentation/usernotifications/unusernotificationcenter/setbadgecount(_:withcompletionhandler:)).
- Capacitor's local-notifications plugin has a badge option on schedule (added 8.3.0) — [Local Notifications API](https://capacitorjs.com/docs/apis/local-notifications). Community plugin @capawesome/capacitor-badge 8.0.4 (2026-10-08, not yet on Capacitor 9) — [npm registry](https://registry.npmjs.org/@capawesome%2Fcapacitor-badge).
- PWA Badging API: setAppBadge and clearAppBadge work while the web app is in the foreground or handling push events — [WebKit Web Push post](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).

### Inferences
- Midnight pattern: a one-shot calendar notification at 00:00 with badge 1, re-armed on each open; clear with setBadgeCount(0) when today's goal is met.
- Whether a notification with a badge but no title, body or sound is delivered silently is **unverified**; a minimal visible message may be needed.
- A notification sets a fixed number only, so it cannot reflect state changed on another device.

### Gaps
- Silent badge-only delivery behaviour not found in Apple docs.

## 10. Background tasks (BGAppRefreshTask) for refreshing widget or badge

### Takeaway
Classification: **a wrapper can do this** via the official @capacitor/background-runner 4.1.0 (2026-11-30), but it is best-effort and unsuited to a guaranteed midnight update. Effort **M**. Paid program: not required (Background modes are on the free tier).

### Cited Findings
- BGAppRefreshTask (iOS 13) is for short content refresh and needs the background fetch capability — [BGAppRefreshTask](https://developer.apple.com/documentation/backgroundtasks/bgapprefreshtask). The system decides when to launch it and gives up to 30 seconds; you must call task completion or the system terminates the app — [Choosing background strategies](https://developer.apple.com/documentation/backgroundtasks/choosing-background-strategies-for-your-app).
- Background modes are available on the free tier — [Supported capabilities (iOS)](https://developer.apple.com/help/account/reference/supported-capabilities-ios).
- Capacitor Background Runner: JS in a headless context, about 30 s per invocation, "iOS will determine when and how often you task will ultimately run", no state between runs, no simulator, needs Background Modes and a permitted identifier — [Background Runner API](https://capacitorjs.com/docs/apis/background-runner); latest 4.1.0 (2026-11-30), repo active — [GitHub API](https://api.github.com/repos/ionic-team/capacitor-background-runner).

### Inferences
- Treat BGAppRefresh as an opportunistic freshener (for example a sync pull). Use timeline entries (widget) and scheduled notifications (badge) for deterministic time-based changes.

### Gaps
- No primary data on real-world BGAppRefresh frequency for a rarely opened app.

## 11. Summary and the data-access consequence

### Takeaway
Widgets, interactive widgets and controls, Live Activities, App Intents/Siri/Spotlight, Focus filters and the Watch all need a Swift target; local notifications, haptics and the midnight badge work from a wrapper with official plugins. Every extension reads data only through App Group storage, so route (1) needs a JS-to-App-Group mirror plus a queue merge, while route (2) owns the blob natively.

### Cited Findings
- Extensions and apps share data via App Group shared UserDefaults or container files — [Configuring app groups](https://developer.apple.com/documentation/xcode/configuring-app-groups).
- Capacitor Preferences uses standard UserDefaults, so a bridge plugin or custom Swift is needed for an App Group — [Preferences API](https://capacitorjs.com/docs/apis/preferences), [capacitor-widget-bridge](https://github.com/kisimediaDE/capacitor-widget-bridge).
- I found no primary source saying an extension can read a WKWebView's localStorage. Community write-ups put the files under the app's own Library/WebKit/WebsiteData/LocalStorage — secondary blogs only, **unverified**.

### Inferences
- Summary (class; plugin or target; effort; paid needed):
  - Widgets: native target plus community bridge; M; no by capability table.
  - Interactive widget logging: native; M to L; no.
  - Live Activity timer: native target plus community plugin; M; no.
  - Control Center and Action button: native; S to M; no.
  - Local notifications: official plugin; S; no.
  - Haptics: official plugin; S; no.
  - App Intents, Siri, Spotlight, Focus: native (plus community Capgo); M to L; no (Siri capability unverified).
  - Apple Watch: native; L; no for WatchConnectivity, yes for CloudKit.
  - Midnight badge: official plugin; S; no.
  - BGAppRefresh: official background-runner; M; no.
- The wrapper's web origin differs from the Safari PWA's GitHub Pages origin, so existing localStorage does not carry over; moving over needs export/import or a sync restore. Inference, not tested.
- The paid program removes the 7-day re-sign and enables Push and CloudKit; for a one-user app the 7-day re-sign is the main free-tier cost.

### Gaps
- Whether a Personal Team can provision an App Group shared with an extension was not confirmed by a primary test.
