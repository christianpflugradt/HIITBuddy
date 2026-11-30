# Working on HIITBuddy

- Follow the setup in [README.md](README.md). Use `mise exec -- git commit` and `mise exec -- git push` so hooks inherit the pinned tools. Re-sync the hooks after changing governance imports.
- Read the relevant [Why artifacts](why/README.md) before changing behavior or interfaces. Resolve discrepancies with the implementation explicitly. Update affected artifacts, tests, citations and reader documentation together. Keep IDs permanent and record superseded decisions with `supersedes`.
- For browser changes, install Chromium with `mise exec -- npx playwright install chromium` and run `mise exec -- npm run test:browser`. For training-display changes, also run `mise exec -- npm run audit:layout` and inspect the screenshots in `tmp/layout-audit/`. Review the changed combinations of viewport and participant count for timer prominence, legible names and station labels, and space usage.
- For release changes, read the [Release workflow](.github/workflows/release.yml) and [artifact declaration](.github/release-artifacts.json). Preserve the handoff from the verified per-platform candidates to publication.
