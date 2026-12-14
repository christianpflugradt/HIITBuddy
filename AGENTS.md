# Working on HIITBuddy

- Follow the setup in [README.md](README.md).
- For browser changes, run `mise run setup` for Chromium, then run `mise exec -- npm run test:browser`. For training-display changes, also run `mise exec -- npm run audit:layout` and inspect the screenshots in `tmp/layout-audit/`. Review the changed combinations of viewport and participant count for timer prominence, legible names and station labels, and space usage.
- For release changes, read the [Release workflow](.github/workflows/release.yml) and [artifact declaration](.github/release-artifacts.json). Preserve the handoff from the verified per-platform candidates to publication.
