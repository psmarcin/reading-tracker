## Why

Small rough edges of the home-screen app on iPhone:
- A grey fading area at the top: content starts close to the status bar, and anything scrolled up shows through the status bar strip.
- The floating tab bar has the same colour as the cards in dark mode and its shadow is invisible there, so over a card its edge disappears.
- iOS may turn long digit runs (ISBNs, page counts) into phone links.
- Number keyboards show a plain return key.

## What Changes

- `style.css`: screens start 2rem below the top safe area. A fixed, non-interactive strip as tall as that safe area, in the page colour, sits above the content.
- `style.css`: the tab bar gets a 1px outline in the line colour and, where supported, a frosted background (78% bar colour, saturate and blur), like an iOS tab bar.
- `index.html`: `<meta name="format-detection" content="telephone=no">`.
- `js/sheet.js`, `js/add.js`, `js/detail.js`: numeric fields get `enterkeyhint="done"`.

## Capabilities

### Modified Capabilities
- `offline-app`: home-screen polish (status bar area, tab bar edge, no phone links, Done key).

## Impact

`style.css`, `index.html`, `js/sheet.js`, `js/add.js`, `js/detail.js`, `test/checks/430-iospolish.js`. No data change.
