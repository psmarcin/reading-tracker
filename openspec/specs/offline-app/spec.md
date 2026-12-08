# offline-app Specification

## Purpose

Makes the tracker behave like an app on the iPhone: installed on the home screen, usable without a connection, with data kept on the device.

## Requirements

### Requirement: Installable on iPhone
The app SHALL be installable from iOS Safari to the home screen and SHALL then open full screen without browser chrome, with its own name and icon.

#### Scenario: Add to Home Screen
- **WHEN** the reader uses Safari's Add to Home Screen on the app URL and opens the icon
- **THEN** the app opens standalone with its name and icon

### Requirement: Works offline
After the first successful load, the app SHALL open and be fully usable without a network connection. A newly deployed version SHALL reach the device without manual steps beyond reopening the app while online.

#### Scenario: Airplane mode
- **GIVEN** the app was opened once online
- **WHEN** the reader opens it in airplane mode and saves a page
- **THEN** the app loads and the entry is saved

#### Scenario: Update arrives
- **GIVEN** a new version was deployed
- **WHEN** the reader opens the app online, closes it and opens it again
- **THEN** the new version is running

### Requirement: Data stays on the device
All books and entries SHALL be stored on the device only and SHALL persist across app restarts and app updates. The app SHALL NOT send reading data to any server.

#### Scenario: Restart
- **GIVEN** saved books and entries
- **WHEN** the reader closes and reopens the app
- **THEN** all books and entries are still there

#### Scenario: Update keeps data
- **GIVEN** saved books and entries
- **WHEN** a new version of the app loads
- **THEN** all books and entries are still there

### Requirement: English, light and dark
The interface SHALL be in English and SHALL follow the system light or dark appearance, unless the reader chose a theme in Settings, using the Pulse palette in both. Body text and labels SHALL have a contrast of at least 4.5:1 against their background.

#### Scenario: Dark mode
- **GIVEN** the phone is in dark mode
- **WHEN** the reader opens the app
- **THEN** the app renders on a dark navy ground with coral accents

#### Scenario: Light mode
- **GIVEN** the phone is in light mode
- **WHEN** the reader opens the app
- **THEN** the app renders on a white ground with coral accents

### Requirement: Update prompt
When a new version of the app has finished downloading while it is open, the app SHALL show "New version ready" with a Reload button above the content, without covering it. Reloading SHALL start the new version; ignoring it SHALL leave the current version running until the next cold start. The prompt SHALL also appear when the download finishes while the page is still loading. No prompt SHALL appear when nothing changed.

#### Scenario: After a deploy
- **GIVEN** a new version was deployed
- **WHEN** the reader opens the app online
- **THEN** the prompt appears above the 7-day card and Reload starts the new version

#### Scenario: Nothing deployed
- **WHEN** the reader opens the app and no file changed
- **THEN** no prompt appears

#### Scenario: Download ends during page load
- **GIVEN** a new version was deployed
- **WHEN** the reader reloads the app online and the new files finish downloading before the page has loaded
- **THEN** the prompt still appears once the page has loaded

### Requirement: Old data set aside
When stored data is not in the current format, the app SHALL start empty, keep the old data aside untouched, and say so once.

#### Scenario: First open after the update
- **GIVEN** books and entries stored in the previous format
- **WHEN** the reader opens the updated app
- **THEN** the app starts empty, says once that the old data was kept aside, and the old data is still in storage

### Requirement: Light-mode orange
In light mode, filled orange surfaces (buttons, the + button, selected pills) SHALL be a bright orange with dark text on it, and orange used as text on a light background SHALL be a darker orange. Both text pairs SHALL have a contrast of at least 4.5:1. Dark mode SHALL keep its coral.

#### Scenario: Light orange
- **GIVEN** the app is in light mode
- **THEN** the + button and filled buttons are bright orange with dark text readable at 4.5:1 or more, and orange text on the page is a darker orange readable at 4.5:1 or more

### Requirement: Theme setting
Settings SHALL offer a Theme choice of System, Light or Dark, with System as the default. The choice SHALL apply immediately, SHALL be kept across restarts, and SHALL also set the colour of the browser bar. System SHALL follow the phone's appearance.

#### Scenario: Choose a theme
- **WHEN** the reader chooses Dark in Settings while the phone is in light mode
- **THEN** the app turns dark at once and Dark shows as selected

#### Scenario: Forced light
- **GIVEN** the phone is in dark mode and the reader chose Light
- **THEN** the app renders in light colours

#### Scenario: System follows the phone
- **GIVEN** the reader chose System
- **THEN** the app follows the phone's light or dark appearance

#### Scenario: Theme survives restart
- **GIVEN** the reader chose Dark
- **WHEN** the app is closed and opened again
- **THEN** it opens dark with Dark selected

### Requirement: Swipe down closes a sheet
The log window, the entry edit sheet and the pause sheet SHALL follow a downward drag that starts on their top strip (the grab bar area) and SHALL close when released past a quarter of the sheet's height or after a quick downward flick. A shorter drag SHALL return the sheet to its place. Closing this way SHALL behave exactly like closing with the button and SHALL save nothing.

#### Scenario: Drag past the threshold
- **GIVEN** the log window is open
- **WHEN** the reader drags its top strip down past a quarter of its height and lets go
- **THEN** the window closes, nothing is saved, and the page behind is where it was

#### Scenario: Short drag
- **WHEN** the reader drags the top strip down a little and lets go
- **THEN** the sheet returns to its place and stays open

#### Scenario: Reopen after a swipe
- **GIVEN** the reader closed the log window by swiping
- **WHEN** the reader opens it again
- **THEN** it opens in its normal place

### Requirement: Swipe from the edge goes back
On the book page, a rightward swipe that starts at the left edge of the screen SHALL do the same as the screen's Back control. Other screens SHALL ignore it, and the add and edit form SHALL ignore it so typed changes are never lost.

#### Scenario: Back from a book
- **GIVEN** the book page of a book being read
- **WHEN** the reader swipes right from the left edge
- **THEN** Home is shown

#### Scenario: Edit form ignores it
- **GIVEN** the edit form with a changed title
- **WHEN** the reader swipes right from the left edge
- **THEN** the form stays with the changed title

### Requirement: Screens slide
Opening the book page SHALL slide the new screen in from the right, and going back from it SHALL slide it out to the right, where the browser supports view transitions. Switching tabs and any other route change SHALL show the new screen at once. With Reduce Motion on, or without support, every change SHALL show the new screen at once. The tab bar SHALL stay still during a slide.

#### Scenario: Open a book
- **WHEN** the reader taps a book on Home
- **THEN** the book page slides in from the right and the tab bar stays still

#### Scenario: Reduce Motion
- **GIVEN** Reduce Motion is on
- **WHEN** the reader opens a book
- **THEN** the book page appears without sliding

### Requirement: Pressed state
Buttons, book cards, list rows, the Back control and the tab bar links SHALL show a pressed state while a finger is on them, on the iPhone as well.

#### Scenario: Hold a card
- **WHEN** the reader holds a finger on a book card on Home
- **THEN** the card shows as pressed until the finger lifts

### Requirement: No accidental selection
A long press on buttons, links, covers, book cards, the grab bar or the tab bar SHALL NOT select text or open the copy or share callout. Text fields, notes and the rest of the page text SHALL stay selectable.

#### Scenario: Long press on the + button
- **WHEN** the reader long-presses the + button
- **THEN** no text is selected and no callout appears

#### Scenario: Typing still works
- **WHEN** the reader taps the note field on a book page
- **THEN** the field takes text as before

### Requirement: Text size follows the iPhone
The app's base text size SHALL follow the iPhone text-size setting, scaled so the default setting gives today's 16 px, and SHALL stay between 16 px and 20 px. It SHALL update when the reader returns to the app after changing the setting.

#### Scenario: Default size
- **GIVEN** the iPhone text size is the default
- **THEN** the app's base text is 16 px

#### Scenario: Larger text
- **GIVEN** the reader chose a larger text size on the iPhone
- **WHEN** the reader opens the app
- **THEN** the text is larger, at most 20 px for the base size, and the layout still fits the screen

### Requirement: Theme before first paint
A Light or Dark theme chosen in Settings SHALL be applied before the app first paints, so the app never shows the other theme while launching.

#### Scenario: Dark on a light phone
- **GIVEN** the reader chose Dark and the phone is in light mode
- **WHEN** the app launches
- **THEN** the first screen is dark from the start

### Requirement: Toast contrast
The Undo action in the toast SHALL have a contrast of at least 4.5:1 against the toast in light and dark.

#### Scenario: Dark toast
- **GIVEN** the dark theme
- **WHEN** a toast with Undo shows
- **THEN** Undo has at least 4.5:1 contrast against the toast

### Requirement: No second slide after a system back
When the system already animated a back navigation (the back swipe), or no tap in the app started it, the app SHALL show the previous screen at once without its own slide. A Back tap or the edge strip SHALL still slide.

#### Scenario: System back swipe
- **GIVEN** a month page opened from Goals
- **WHEN** the reader goes back with the system back swipe
- **THEN** Goals shows once, without a second slide

#### Scenario: Back control
- **GIVEN** a month page opened from Goals
- **WHEN** the reader taps Back
- **THEN** the month page slides out to the right

### Requirement: Clear of the status bar
Every screen SHALL start at least 2rem below the top safe area, and the area under the status bar SHALL show the page colour, never content scrolled beneath it.

#### Scenario: Scroll up on iPhone
- **GIVEN** the app runs from the home screen
- **WHEN** the reader scrolls a long screen up
- **THEN** the status bar area stays the page colour and the first content at rest starts clear of it

### Requirement: Tab bar edge stays visible
The floating tab bar SHALL have a visible outline, and where the browser supports it a frosted background that blurs the content behind it, so its edge is clear over cards in light and dark.

#### Scenario: Over a card in dark mode
- **GIVEN** dark mode and a book card scrolled under the tab bar
- **THEN** the tab bar's edge is still visible

### Requirement: Phone-style details
Numbers in the app SHALL NOT turn into phone links, and number fields SHALL show Done on the keyboard's return key.

#### Scenario: Type a page
- **WHEN** the reader taps the page field in the log window
- **THEN** the number keyboard shows Done

### Requirement: Launch screens
The app SHALL offer an `apple-touch-startup-image` for each current iPhone portrait size, in light and dark, showing the page background with the app icon centred and nothing else. Each link SHALL carry the device width, height, pixel ratio, portrait orientation and colour scheme as its media query, and point to an existing PNG whose pixel size is in its file name. The images SHALL be deployed but not precached.

#### Scenario: Link matches file
- **WHEN** the page head is read
- **THEN** every startup image link points to a file under `icons/splash/` whose name gives its pixel size, and whose media query matches that size at its pixel ratio

#### Scenario: Both looks
- **WHEN** the links are listed
- **THEN** each size has one light and one dark link

### Requirement: Deploy retries a late artifact
A push to main that passed the checks SHALL deploy even when GitHub lists the uploaded site a few seconds late: the deploy step SHALL retry once after a pause before failing.

#### Scenario: Artifact listed late
- **GIVEN** the site upload succeeded
- **WHEN** the first deploy attempt reports no artifact named github-pages
- **THEN** a second attempt runs 30 seconds later and the site is published

### Requirement: Light-mode orange numbers, stars and today ring
Light mode SHALL have one fill orange for buttons, bars, big numbers and the app icon. Small orange text SHALL use a darker orange (4.5:1). Stars SHALL be gold with no outline. The today ring SHALL be the star gold. The listening colour SHALL be the star gold. Small waiting text SHALL be a deep orange (4.5:1). No blue. Dark mode SHALL NOT change.

#### Scenario: Books count in light mode
- **GIVEN** light mode
- **WHEN** the reader opens the Books tab
- **THEN** the "books this year" number has exactly the colour of the Add book button, at least 3:1 on its background

#### Scenario: Stars in light mode
- **GIVEN** light mode and a rated book
- **WHEN** the reader sees its stars
- **THEN** the filled stars are bright gold with no outline and empty stars look as before

#### Scenario: Today ring in light mode
- **GIVEN** light mode and today not yet met
- **WHEN** the reader sees the 7-day dots or the calendar
- **THEN** today's ring is the star gold

#### Scenario: Listening in light mode
- **GIVEN** light mode
- **WHEN** the reader sees Reading vs listening
- **THEN** the listening part of the bar and its key are the star gold

#### Scenario: App icon colour
- **WHEN** the app is added to the home screen
- **THEN** its icon background is the same orange as the Add book button in light mode

#### Scenario: Dark mode unchanged
- **GIVEN** dark mode
- **WHEN** the reader opens any screen
- **THEN** accent numbers, stars, the today ring and the listening colour have the colours they had before

### Requirement: Log button shadow
The Log button in the tab bar SHALL cast a small neutral (black) shadow in both themes, not an accent-coloured glow, so nothing coloured hangs over the frosted bar.

#### Scenario: Neutral shadow
- **WHEN** the tab bar is shown in light or dark
- **THEN** the Log button's shadow is black with transparency and has no accent colour

### Requirement: Scroll on Back
The app SHALL restore scroll positions itself, with the browser's own scroll restoration off, so the screen being left never jumps before the next one shows. Leaving a pushed screen for a tab screen SHALL return it to the scroll position it had when left; any other route change SHALL start at the top. While a slide runs both screens SHALL stay pinned to the screen at their own scroll place, so no scroll change moves them; the scroll is set when the slide ends.

#### Scenario: Back to the Books list
- **WHEN** the reader scrolls the Books list, opens a book and goes Back
- **THEN** the Books list shows at the position it was left at, and the book page did not move before the list appeared

#### Scenario: Opening a screen
- **WHEN** the reader opens a book page or switches tabs
- **THEN** the new screen starts at the top

#### Scenario: Back slide keeps the scroll
- **WHEN** the reader taps Back on a book page opened from a scrolled list, with motion allowed
- **THEN** the page scroll does not change during the slide, and when it ends the list is at its saved place with no offset left

#### Scenario: The system restores the scroll during the slide
- **WHEN** the page scroll changes as Back starts or while the slide runs
- **THEN** the book page stays where it was and the list shows at its saved place

### Requirement: One colour palette
Every literal colour SHALL be declared once, in the palette at the top of `style.css`. Styles SHALL use role tokens that pick a palette entry for light and for dark. Scripts SHALL read palette entries by name. The theme-color metas and the manifest SHALL use palette colours. A check SHALL fail on a colour literal anywhere else.

#### Scenario: A stray colour
- **WHEN** a rule or script declares a colour literal outside the palette
- **THEN** `node --test test/files.test.js` fails naming the line

#### Scenario: Looks unchanged
- **WHEN** the reader opens Today, Books, Calendar, a month page or Settings in light or dark
- **THEN** they look exactly as before the change
