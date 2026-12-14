# HIITBuddy

[![build](https://github.com/christianpflugradt/HIITBuddy/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/christianpflugradt/HIITBuddy/actions/workflows/ci.yml) [![audit](https://github.com/christianpflugradt/HIITBuddy/actions/workflows/dependency-audit.yml/badge.svg?branch=main)](https://github.com/christianpflugradt/HIITBuddy/actions/workflows/dependency-audit.yml) [![release](https://img.shields.io/github/v/release/christianpflugradt/HIITBuddy?display_name=tag&sort=semver)](https://github.com/christianpflugradt/HIITBuddy/releases) [![license](https://img.shields.io/badge/license-Apache%202.0-3949ab.svg)](https://opensource.org/licenses/Apache-2.0)

[![tests](https://christianpflugradt.github.io/badges-and-stuff/hiitbuddy/tests.svg)](https://christianpflugradt.github.io/badges-and-stuff/) [![line coverage](https://christianpflugradt.github.io/badges-and-stuff/hiitbuddy/line-coverage.svg)](https://christianpflugradt.github.io/badges-and-stuff/) [![branch coverage](https://christianpflugradt.github.io/badges-and-stuff/hiitbuddy/branch-coverage.svg)](https://christianpflugradt.github.io/badges-and-stuff/) [![LOC](https://christianpflugradt.github.io/badges-and-stuff/hiitbuddy/loc.svg)](https://christianpflugradt.github.io/badges-and-stuff/)

HIITBuddy runs interval circuits on a shared screen, especially a landscape tablet.
It rotates participants through exercise stations and displays assignments and a countdown.

## Run HIITBuddy

With Docker Compose and `make` installed, run `make build` to pull the latest
published image and start the app at [localhost:8080](http://localhost:8080).
Use `make down` to stop it or `make up` to start it again.

Choose **New Workout**, add the people and stations, set the timers and start.
Use **Copy** in setup to reopen the same configuration on another device.
Anyone with the link can read the setup, including participant names.

## Work on the repository

Install [mise](https://mise.jdx.dev/) and run these commands from the repository root.

```sh
mise trust
mise install
mise run setup
mise exec -- please sync --yes
```

- `mise run setup` also installs the Chromium used by the browser tests into
  `.tools/playwright/`, which Git ignores.
- `mise exec -- npm run dev` builds and serves the current checkout.
  The manual server defaults to port 8080.
- `mise exec -- npm run test:browser` runs the browser tests and
  `mise exec -- npm run audit:layout` saves layout screenshots and a report
  under `tmp/layout-audit/`. Each command starts its own server on a free
  loopback port and limits verification to five minutes.
- `mise run format` formats JavaScript, TypeScript, Python and shell scripts.
  The Git hooks use the shared TypeScript and Python rulesets for formatting,
  lint and type checks.
- [Why](why/README.md) defines the product requirements, decisions, component
  boundaries and share-link contract.
