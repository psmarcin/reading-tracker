## Why

In light mode three colours feel off. The big "N books this year" number on the Books tab is a darker, browner orange (`--accent-ink`, #c2410c) than the orange used everywhere else (`--accent`, #f0703f). Stars and the "today" ring use `--today` (#8f5b0c), a brown, while dark mode uses a warm gold (#ffc463) that reads much better. Dark mode is liked and stays as it is.

## What Changes

- New token `--accent-big`: an orange that looks like `--accent` and meets 3:1 as large text. Light #ee6a37 (3.11:1 on white); dark equals `--accent` (unchanged). Large display numbers use it instead of `--accent-ink`.
- New tokens `--star` (star fill) and `--gold-line` (thin star outline and the today ring). Light: gold fill #f5b301 with a #a8740a outline and ring (at least 3:1 on the page and card grounds). Dark: both #ffc463, no visible outline change.
- `--today` stays the text colour (4.5:1 in light); it is no longer used for stars or rings.
- Empty stars keep their current subtle look.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `offline-app`: ADDED requirement for light-mode accent number, star and today-ring colours.

## Impact

- `style.css` (tokens and the rules that use them), small markup hook in `js/ui.js` if the star outline needs a filled-state class.
- New check `test/checks/470-lightcolours.js`. No data, sync or service worker change.
