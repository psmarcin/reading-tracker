## Context

Colours are CSS tokens at the top of `style.css`, switched by `prefers-color-scheme`. One orange token (`--accent`, #c2410c in light) serves as fill and as text colour, so it cannot be both bright as a fill and dark enough as text.

## Goals / Non-Goals

**Goals:** brighter light-mode fills with readable dark text; a System / Light / Dark choice that applies at once and survives export and import.

**Non-Goals:** changing dark mode, new palettes, per-screen themes.

## Decisions

- **Two orange tokens.** `--accent` (fill) becomes #f0703f in light mode, with `--accent-text` #1c0c06 on it (about 6.5:1). A new `--accent-ink` (#c2410c in light, the dark-mode coral in dark) is used wherever orange is text or a thin line on the page background (links, percentages, big numbers, dashed outlines). Dark values are unchanged, so `--accent-ink` equals `--accent` there.
- **Theme attribute.** `<html data-theme="light|dark">` forces a theme; no attribute means System. Dark tokens are declared twice: under `:root[data-theme=dark]`, and under the dark media query for `:root:not([data-theme=light])`. `color-scheme` follows the same selectors, so native controls match.
- **Storage.** `settings.theme` is `'system'|'light'|'dark'`. `validateBlob` accepts a missing value (treated as System) and rejects anything else. `defaultSettings` does not write it, so existing data is untouched until the reader chooses.
- **Applying.** A small `applyTheme(theme)` sets or removes the attribute and rewrites the two `theme-color` metas: forced themes set both to that theme's background colour; System restores the media-query pair. Called at start, after a change and after an import. Undo and other `setData` calls do not change settings.theme, so they need nothing.
- **Control.** Three-way segmented radio in a new Theme panel, reusing the `.seg` look. Selecting saves and applies immediately without re-rendering away the selection.
- **Toast link colour.** The light-only media rule for the toast button becomes a token so a forced theme gets it right.

## Risks / Trade-offs

- A short flash of the system theme before the module runs when a forced theme differs; the module script runs before first paint in practice, accepted.
- Orange as thin outline or chart fill on light backgrounds is brighter than before; those are not text, so the 4.5:1 text rule does not apply, and the fill still has a dark label where it carries one.
