## Context

Light tokens live at the top of `style.css`. `--accent-ink` (#c2410c) is used for small text and thin lines and must stay dark enough for 4.5:1. Large numbers (`.lead b` 4rem, `.recap-big` 7.5rem) only need 3:1, so they can use a brighter orange. `--today` serves both as text (`.pausenote`, `.pill.toread`) and as stars and rings.

## Decisions

- Computed WCAG ratios (white / card #f3f4f8): #ee6a37 3.11 / 2.83; #e8622c 3.38 / 3.07; outline #a8740a 4.06 / 3.70 (3.44 on card2). Bright gold fill (#f5b301) cannot reach 3:1 on white by itself, hence the outline. #ee6a37 is the closest to #f0703f that passes on white; the Books number sits on the page (white), so #ee6a37 is used there; the finish recap number sits on a card and uses the card-safe #e8622c (`--accent-big-card`). Stars get a third token `--star-edge` (light #a8740a, dark transparent) so dark stars stay exactly as before.
- Tokens: `--accent-big`, `--star`, `--gold-line`. Dark values: `--accent-big` = `--accent`, `--star` = `--gold-line` = #ffc463. The dark theme block and the `prefers-color-scheme` block both get them (they are duplicated today).
- `--today` stays brown, text only. Only the star and ring rules switch tokens.
- Outline on stars: `-webkit-text-stroke` on filled stars only (a `.on` class from `ui.js` when the fill is above 0), so empty stars are untouched. Dark sets the stroke to the fill colour, so it looks the same.
- Other big accent numbers (Today hero, Goals) are checked in apply and switched only if they use `--accent-ink` at large size.

## Risks

- Text stroke on gradient-clipped partial stars may look heavy at .7rem; verify in screenshots at 390px.
