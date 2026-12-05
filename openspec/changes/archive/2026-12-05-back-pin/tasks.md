## 1. Pin the screens

- [x] 1.1 In the `js/app.js` hashchange handler, pin `#app` (`position: fixed`, left and right 0) at the old scroll before the slide, at the new screen's scroll in the callback, and unpin and set the scroll when it ends
- [x] 1.2 Remove the wait for the scroll to settle

## 2. Checks

- [x] 2.1 `test/checks/580-back-pin.js`: scroll changes as Back starts and mid-slide move neither screen; fails on both older versions
- [x] 2.2 Logic, files and full browser runs pass
