## Why

The deploy job sometimes fails right after a successful upload: `actions/deploy-pages` asks for the artifact one second after `upload-pages-artifact` finalised it, and GitHub's artifact listing has not caught up ("Fetching artifact metadata failed", "No artifacts named github-pages were found"). Four of the last eighteen pushes to main needed a manual re-run.

## What Changes

- `.github/workflows/checks.yml`: the deploy step may fail without failing the job; if it did, wait 30 s and run `actions/deploy-pages` once more. The environment URL takes whichever attempt succeeded. A second failure fails the job as before.

## Capabilities

### Modified Capabilities
- `offline-app`: a push to main deploys without a manual re-run when the artifact listing lags.

## Impact

`.github/workflows/checks.yml` only.
