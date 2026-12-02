## Decisions

- In `pauseSheet`, a row styled like the other options holding `<input type="date" min="<tomorrow>">` (transparent input over a label, as in the log window's Other date, so iOS opens its own picker). On `change` with a valid date: `setStatus(data, id, 'paused', today, date)`, close the sheet, go Home, same as the 1 week path in `app.js`. Invalid or empty: message in the sheet, nothing changes.
