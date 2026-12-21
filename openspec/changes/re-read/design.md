## Context

Everything about a book's progress assumes one pass: the position only goes forward (`bookLog`, `validateBlob` reject entries going back), there is one entry per book per day, finishing sets `finishedOn` once, and the sync merge repairs a book whose pages go backwards by taking it whole from one side. A second pass inside the same book would break all of these.

## Goals / Non-Goals

**Goals:** start a new read of a Read or DNF book in one tap, keep every earlier read intact, show how many times a book was read on its page.

**Non-Goals:** several rounds inside one book record; a count on shelf cards; carrying rating, note or Finish by into the new read.

## Decisions

- **A re-read is a linked copy.** `rereadBook` adds `newBook({ id, title, author, format, totalPages, genre, series, source, cover, startPage: 0, startedOn: today, createdOn: today, rereadOf: book.id })`. Each read is an ordinary book, so pages, goals, streaks, calendar, shelf, finishing, export and sync work unchanged, and a finished re-read counts like any book (the reader chose this).
- **`rereadOf` is optional, any non-empty string.** It may point at a deleted book; `validateBlob` does not require the target to exist, because a stricter check would set the reader's data aside on open. No version bump: older deploys ignore unknown book fields, and the edit form's `Object.assign` keeps it.
- **`readsOf(data, book)`** follows `rereadOf` back to the first read that still exists (a visited set stops a cycle from a hand-edited import), then returns every book whose walk ends at the same first read, sorted by the number of links back to it, then `createdOn` (a same-day re-read still follows its read). Small: a reader has hundreds of books at most.
- **`canReread`**: status `finished` or `dnf` and it is the last of `readsOf`. Only the newest read offers it, so a second tap on an old read cannot fork the chain. A reading or paused re-read hides it on all earlier reads.
- **Cover photo** is copied like the add form saves one: `coverSrc(book, Covers.map)` → `Covers.put(newId, src)` then the `idb` marker, inline if that fails, `null` if there is no photo. IndexedDB is keyed by book id, so sharing one entry would break when either read is deleted.
- **Delete keeps the chain**: in `del-book`, a book with `rereadOf === deleted.id` takes the deleted book's `rereadOf` (the field is dropped when it had none).
- **UI**: Re-read is a small `quiet` button beside Edit book (not in the actions row, so it stays out of the way and DNF keeps Resume alone there). The handler saves, goes to `#/` like Start and Resume, and shows `Reading again · <title>` with Undo (the existing snapshot toast). The Reads panel reuses `.panel`/`.drow` after the dates panel: heading `Reads`, line `Read N time(s)` (`Not finished yet` when none finished), one row per read with an ordinal, dates (`fmt`) or status, a link to the other reads; the open read is marked `This read`.

## Risks / Trade-offs

- Undo leaves the copied photo in IndexedDB until the next prune: harmless, as with other undone saves.
- The Read shelf and Paused/DNF folds list each read as its own card. The reader asked for the count on the book page only; a shelf mark can follow if she wants it.
- Two devices pressing Re-read on the same book while offline make two new reads; sync keeps both (different ids). Rare for one reader; either can be deleted.
