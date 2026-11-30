# HIITBuddy

[![build](https://github.com/christianpflugradt/HIITBuddy/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/christianpflugradt/HIITBuddy/actions/workflows/ci.yml) [![release](https://img.shields.io/github/v/release/christianpflugradt/HIITBuddy?display_name=tag&sort=semver)](https://github.com/christianpflugradt/HIITBuddy/releases) [![license](https://img.shields.io/badge/license-Apache%202.0-3949ab.svg)](https://opensource.org/licenses/Apache-2.0)

[![tests](https://christianpflugradt.github.io/badges-and-stuff/hiitbuddy/tests.svg)](https://christianpflugradt.github.io/badges-and-stuff/) [![line coverage](https://christianpflugradt.github.io/badges-and-stuff/hiitbuddy/line-coverage.svg)](https://christianpflugradt.github.io/badges-and-stuff/) [![branch coverage](https://christianpflugradt.github.io/badges-and-stuff/hiitbuddy/branch-coverage.svg)](https://christianpflugradt.github.io/badges-and-stuff/) [![LOC](https://christianpflugradt.github.io/badges-and-stuff/hiitbuddy/loc.svg)](https://christianpflugradt.github.io/badges-and-stuff/)

HIITBuddy is a lightweight workout companion for interval-based circuit training on a shared screen. It is designed first for tablets in landscape orientation and works well when mounted on a wall during a session.

The app helps a group move through rounds without discussing who goes where next. You choose participants, choose exercises, set the timers, and start. HIITBuddy assigns each active person to a different station, shows the current pairing with a large countdown, handles breaks between efforts and rounds, and keeps going for as many rounds as you want until you finish the workout.

## What it does

- Configure active participants and keep additional names in a pool for later use.
- Start with the eight HYROX stations as built-in defaults.
- Add your own custom exercises with selectable icons.
- Run interval rounds with configurable work, rest, round break, and initial get-ready timers.
- Show the live assignment for every participant so no station is duplicated within a round step.
- Skip the current exercise or jump to the end of the round when needed.
- Extend breaks directly from the workout screen.
- Share a full workout setup through a copied link.
- Finish on a summary screen without requiring an account, backend, cookies, or local storage.

## Running the app

You can run HIITBuddy with Docker Compose and the included `Makefile`.

### Requirements

- Docker
- Docker Compose
- `make`

### Start

```bash
make build
```

This pulls the latest published image from GHCR and starts the container. The app is then available at [http://localhost:8080](http://localhost:8080).

### Stop

```bash
make down
```

### Start again

```bash
make up
```

## How to use it

1. Open the start screen and choose `New workout`.
2. Add people, move them between active and pool, and keep between 1 and 12 active participants.
3. Choose the exercises you want for this workout. Exercises are shown alphabetically, with the built-in HYROX set visually separated from custom ones. You need at least as many selected exercises as active participants, up to 20 exercises total.
4. Set the timers. Get Ready, work and interval rest accept whole seconds from 5 through 300. Round breaks accept 30 through 300 seconds in 30-second increments.
5. Start the workout.

During the workout:

- The first round begins with a get-ready countdown.
- Work and break countdowns use a monotonic clock so missed screen updates do not add time.
- You can skip the current exercise, skip to the round end, or extend breaks with the buttons on screen.
- The workout runs for unlimited rounds until you choose to finish.

## Training display layout

The workout screen now follows a display-first hierarchy:

- Compact header with `Round`, `Phase`, and `Progress`
- Large centered timer that stays visible above the assignments
- Assignment cards as the main content area
- Controls in a smaller footer area

Assignment density adapts to the number of visible participants:

- `few`: up to 4 assignments
- `medium`: 5 to 8 assignments
- `dense`: 9 to 12 assignments

Responsive breakpoints:

- Up to `620px`: compact phone card layout with icon-left/text-right rows
- Up to `980px`: reduced grid density for portrait tablets and smaller laptops
- Above `980px`: larger training-display grid for tablet and desktop views

Product requirement:

- For every relevant viewport and participant count, choose the arrangement that uses space best for that exact case, not just a generically responsive layout.
- `2` participants on wide tablet/desktop should prefer a vertical stack over two oversized side-by-side cards, because participant and exercise labels read horizontally.

The fuller layout rules live in [docs/design-layout.md](docs/design-layout.md).

Automated validation:

- Run `npm run audit:layout` to generate Playwright screenshots and verify layout heuristics for defined phone/tablet cases.
- The audit writes screenshots and a JSON report to `tmp/layout-audit/`.
- Browser dependency setup for a fresh machine: `npx playwright install chromium`

At the end you see a summary screen and can return to a new workout from there.

## Sharing setups

Each setup step includes a copy action. This copies a link that contains the full workout configuration in the URL, so the same people, exercise choices, and timer values can be reopened on another device.
Anyone with the link can read the setup, including names entered by the host. Workout progress stays in the current session.

## Privacy and data model

HIITBuddy is a frontend-only application.

- No backend state
- No accounts
- No cookies
- No local storage

The only share mechanism is the setup link you explicitly copy.

## PWA behavior

HIITBuddy is installable as a Progressive Web App.

- It includes a web app manifest and a service worker so it can be added to the home screen.
- `index.html`, the manifest, and the service worker are always revalidated so deployments become visible quickly.
- Built entry CSS and JS files use content hashes in their filenames and can therefore be cached aggressively until the content actually changes.
- After deployment, a fresh load picks up the updated app. An update preserves a workout and its summary on an already open display.

## For developers

HIITBuddy is a framework-free TypeScript app using native DOM APIs, plain CSS and a small Node-based build and static server. The [Why](why/README.md) records the product requirements, decisions, component boundaries and share-link contract. [Repository governance](.please/README.md) explains local checks and the GitHub Actions workflows.
