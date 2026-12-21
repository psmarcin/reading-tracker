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

# notes for the newest version in js/changes.js; `just release apply` also creates its git.pshome.pl release (GitHub's comes from the deploy)
release mode="plan":
    #!/usr/bin/env bash
    set -euo pipefail
    git fetch origin --tags --quiet
    v=$(node test/release-notes.mjs --version)
    notes=$(node test/release-notes.mjs)
    printf 'v%s\n\n%s\n' "$v" "$notes"
    if [ "{{mode}}" != apply ]; then echo; echo "Plan only: just release apply creates v$v on git.pshome.pl."; exit 0; fi
    if tea releases list --login pshome --repo psmarcin/reading-tracker --output simple | awk -v t="v$v" '{ for (i = 1; i <= NF; i++) if ($i == t) f = 1 } END { exit !f }'; then echo "v$v is already on git.pshome.pl"; exit 0; fi
    tea releases create --login pshome --repo psmarcin/reading-tracker --tag "v$v" --target main --title "$v" --note "$notes"
