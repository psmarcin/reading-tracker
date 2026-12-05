# Frequently used commands. `just` lists them.

[private]
default:
    @just --list

# one-time setup: Playwright and WebKit for the browser checks (miniserve, for `just serve`: brew install miniserve)
setup:
    brew install miniserve
    cd test && npm install && npx playwright install webkit

# unit tests for logic.js
test:
    node --test js/logic.test.js
    node --test test/files.test.js

# browser checks in WebKit, including the update prompt (one area: node test/run.mjs --only calendar)
check:
    node test/run.mjs --update

# everything that must pass before handing back
ci: test check

# serve the app locally at http://localhost:8000
serve:
    miniserve --index index.html -p 8000 .

# example data for a day, e.g. just demo 2026-12-02 docs/demo/reading-tracker-demo.json
demo day out:
    node test/make-demo.mjs {{day}} {{out}}
