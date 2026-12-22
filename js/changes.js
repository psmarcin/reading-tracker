// whats-new: the changelog, newest first. The top entry is the app version (YYYY.MM.DD, .2 for a second release that day).
// A change the reader would notice adds a plain sentence here: to the top entry, or a new entry on top for a new release day.
// The app shows unseen entries once after an update (news.js); the deploy job and `just release` attach them to the releases.
export const CHANGES = [
  { version: '2026.12.22.4', items: [
    'In the morning, the log window always starts on Yesterday again, so reading before bed is easy to add.',
  ] },
  { version: '2026.12.22.3', items: [
    'The estimate on Today stays when your second session with a book is short.',
    'The message after saving says which day it was for, when that is not today.',
    'Changing an entry no longer opens the keyboard right away.',
    'Smaller fixes: the badge setting is a switch, a future date is explained, and the streak band has no lines.',
  ] },
  { version: '2026.12.22.2', items: [
    'Today estimates how many days a book will take from its first log, and no longer counts the days before you started it.',
  ] },
  { version: '2026.12.22', items: [
    'A DNF audiobook on Books shows where you stopped in hours and minutes, not pages.',
  ] },
  { version: '2026.12.21.2', items: [
    'Re-read: a Read or DNF book has Re-read on its page. It starts a new read from the beginning and keeps the old one with its log, rating and note.',
    'A book read more than once lists its reads on its page and says how many times you read it.',
  ] },
  { version: '2026.12.21', items: [
    'What\'s new: after an update, this note says what changed. Settings shows it again.',
    'The reading timer can be paused and resumed.',
    'Half and quarter stars fill the right share of the star.',
    'An audiobook at its end shows "At the end · tap to finish" on Today, and its book page log shows times.',
  ] },
];
