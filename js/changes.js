// whats-new: the changelog, newest first. The top entry is the app version (YYYY.MM.DD, .2 for a second release that day).
// A change the reader would notice adds a plain sentence here: to the top entry, or a new entry on top for a new release day.
// The app shows unseen entries once after an update (news.js); the deploy job and `just release` attach them to the releases.
export const CHANGES = [
  { version: '2026.12.21', items: [
    'What\'s new: after an update, this note says what changed. Settings shows it again.',
    'The reading timer can be paused and resumed.',
    'Half and quarter stars fill the right share of the star.',
    'An audiobook at its end shows "At the end · tap to finish" on Today, and its book page log shows times.',
  ] },
];
