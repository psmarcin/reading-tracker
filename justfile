# Frequently used commands. `just` lists them.

set dotenv-load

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

# notes for the newest version in js/changes.js, as GitHub released it; `just release apply` creates the same release on the self-hosted git host
# (tea login from RT_TEA_LOGIN, set in the gitignored .env)
release mode="plan":
    #!/usr/bin/env bash
    set -euo pipefail
    git fetch origin --tags --quiet
    v=$(node test/release-notes.mjs --version)
    if ! git rev-parse --quiet --verify "refs/tags/v$v" >/dev/null; then echo "v$v has no GitHub release yet: merge and let the deploy make it first."; exit 1; fi
    sha=$(git rev-parse "v$v^{commit}")
    notes=$(node test/release-notes.mjs --at "v$v")
    printf 'v%s at %s\n\n%s\n' "$v" "$sha" "$notes"
    if [ "{{mode}}" != apply ]; then echo; echo "Plan only: just release apply creates v$v on the self-hosted git host."; exit 0; fi
    login=${RT_TEA_LOGIN:?set RT_TEA_LOGIN in .env to the tea login of the self-hosted git host}
    if tea releases list --login "$login" --repo psmarcin/reading-tracker --output simple | awk -v t="v$v" '{ for (i = 1; i <= NF; i++) if ($i == t) f = 1 } END { exit !f }'; then echo "v$v is already on the self-hosted git host"; exit 0; fi
    tea releases create --login "$login" --repo psmarcin/reading-tracker --tag "v$v" --target "$sha" --title "$v" --note "$notes"
