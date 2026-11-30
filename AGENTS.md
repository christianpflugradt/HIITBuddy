# AGENTS.md

- Read `docs/design-layout.md` before changing the workout screen layout or the PWA behavior; it defines the layout and caching requirements.
- Start at `why/README.md` for the agreed product requirements, decisions, component boundaries and share-link contract. The original `.agent/` planning files provide historical context.
- Before a behavior or interface change, read the affected Why artifacts and resolve any disagreement with the implementation explicitly. Update affected artifacts, tests, test citations and reader documentation together. Keep artifact IDs permanent and record superseding decisions through `supersedes`.
- Run `mise exec -- please sync --yes` after changing governance imports and `mise run verify` for deterministic checks. For browser behavior, run `mise exec -- npm run test:browser`. Use `mise exec -- npm run audit:layout` to inspect changes to the training display. See `.please/README.md` for setup.
