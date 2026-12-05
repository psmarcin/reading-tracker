## Decisions

1. **The fill orange is #e8622c, the old card-safe variant**, not #f0703f. It is the lightest of the three that keeps 3:1 for big numbers on both the page and the cards, so every big number can use the same token. It is slightly deeper than the old button fill; dark text on it stays at 5.63:1.
2. **Tokens are removed, not aliased.** `--accent-big` and `--accent-big-card` would both equal `--accent` in both themes, so their uses switch to `var(--accent)`. That is fewer names to keep apart.
3. **`--accent-ink` stays a separate, darker orange.** Small text needs 4.5:1. Using the fill orange for small text would fail the axe pass and readability; using body text colour would lose the link cue.
4. **The lead uses `align-items: center`.** The two-line block centres on the number's box. The number's line-height is 1, so its box is close to its glyphs.
