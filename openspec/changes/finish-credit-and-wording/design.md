## Decisions

- Reuse `L.finishRest` for the date save: one rule for "the rest of the book counts on the finish day". It returns the same data when nothing is missing, which is the "save as today" case.
- The toast has no Undo: the reader can delete the entry from the log, and the date save has no undo today.
- Paused sync: the status line already carries "Sync is paused" and the reason, so no separate bold line is shown while paused (the bold "Sync is on." stays for the running state). A check pins that the text appears once.
- Backup text depends on whether sync is configured (paused counts as configured); the sync panel is unchanged.
