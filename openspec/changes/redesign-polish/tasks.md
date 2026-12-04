## 1. Log window line (js/sheet.js, style.css)

- [x] 1.1 `todayLine`: when `read >= p.need` print "Today <b>read / need</b> pages|min <span aria-hidden="true">✓</span> on track for D" and set class `done` on `#todayline`; otherwise the current "to stay on track" text and no class. Reset the class each call (the element is reused while typing).
- [x] 1.2 `style.css`: `.todayline.done { color: var(--ok); }` (keep `b` in `--text`); check contrast in light and dark.

## 2. Finish by in the add form (js/add.js)

- [x] 2.1 Render the optional "Finish by" date input (`name="target"`, `min="${today()}"`) in the add form only, after the current position fields and before "More options".
- [x] 2.2 `saveBook`: for a new book read `target`; `L.validateTarget(value, today())` error goes to `setMsg` and nothing is saved; a non-empty value is passed to `L.newBook` as `target`. Do not read or write `target` on the edit path.
- [x] 2.3 Confirm `node --test test/files.test.js` passes (no module added).

## 3. Finish sheet focus (js/recap.js, index.html, style.css)

- [x] 3.1 `index.html`: `tabindex="-1"` on `#recap`; `openRecap` calls `dlgRecap.focus()` after `showModal()`. `style.css`: `#recap:focus { outline: none; }`.
- [x] 3.2 Check that Tab from the sheet reaches the × and the rating, and shows the ring there.

## 4. Tests

- [x] 4.1 `js/logic.test.js`: only if logic changes; otherwise note "no logic change" in the commit. (A pinned case that `paceNeeded.done` equals `read >= need` at 0, need - 1, need, need + 1 is cheap and is added if not already covered.)
- [x] 4.2 New module `test/checks/370-polish.js`: (a) log window line below the need reads "to stay on track" with no check and no `done` class; (b) typing a position that reaches or passes the need switches it to "Today 4 / 2 pages ✓ on track for D" with `--ok` colour, and back when the typed value drops; (c) audiobook in minutes; (d) add form has an optional Finish by with `min` = today; adding with a date stores `target`, the blob validates and Today shows "Today 0 / N ... by D" at once; adding without one stores no `target`; a past date is refused with a message and nothing is added; (e) editing a book that has a target keeps it and the edit form has no Finish by; (g) steppers: + and − change Page by one from the typed value, from the prefill when empty, and stop at startPage and totalPages; the calc line and today line update; an audiobook at 1 h 59 min + gives 2 h 0 min, at 2 h 0 min − gives 1 h 59 min, stops at 0 and at the length; the buttons are `type=button`, at least 44px, have the aria-labels above and do not break the layout width at 390px; a keyboard-style click steps once; a pointer press steps once on `pointerdown` and the following click adds nothing; holding (dispatched `pointerdown`, wait ~700 ms) repeats and `pointerup` stops it; (f) opening the finish sheet leaves `document.activeElement` on `#recap`, not the × button, and `:focus-visible` does not match it; the × is still focusable by Tab.
- [x] 4.3 Run `node --test js/logic.test.js`, `node --test test/files.test.js` and `node test/run.mjs --update` (axe included).

## 5. Position steppers (js/sheet.js, style.css)

- [x] 5.1 `renderSheet`: wrap the Page field (paper/ebook) and the h and min fields (audio) in `.stepper`-based markup with a − button before and a + button after (`type="button"`, `data-act="nudge"`, `data-d="-1"` / `"1"`, aria-labels "One page less" / "One page more", audio "One minute less" / "One minute more"). Keep field names (`page`, `h`, `m`) and `focusPosition` working.
- [x] 5.2 `nudge(b, d)`: `setPosition(b, L.applyShortcut(typed or current, d, bounds(b)))`, clear `sheet.error`, `updateCalc()`. Audiobook rolls minutes into hours and back through `setPosition`.
- [x] 5.3 Press-and-hold: `pointerdown` on a stepper steps once, repeats after ~400 ms every ~100 ms; stop on `pointerup`, `pointercancel`, `pointerleave`, on `renderSheet` and on dialog close. A flag set on `pointerdown` makes the following `click` a no-op; a click without it (keyboard) steps once. Register `nudge` in `actions`.
- [x] 5.4 `style.css`: stepper layout for the log window (buttons at least 44px wide and as tall as the field, `touch-action: manipulation`, `user-select: none`, `-webkit-touch-callout: none`), text contrast at least 4.5:1 in light and dark; no overflow at 390px for the audiobook row (− h min +).

## 6. Check by eye

- [x] 6.1 Screenshots at 390px in light and dark: log window with the done line and the steppers (paper and audiobook), add form with Finish by, finish sheet just opened. Text contrast at least 4.5:1.

## 7. No keyboard on open

- [x] 7.1 `js/sheet.js` `focusPosition`: focus the log sheet itself (`#log` gets `tabindex="-1"`, no outline) instead of the Page or hours field, so the iPhone keyboard stays down until the reader taps the field
- [x] 7.2 `370-polish.js`: the log window opens with focus on the sheet
