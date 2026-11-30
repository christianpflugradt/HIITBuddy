# Why

HIITBuddy helps a host run an interval circuit on a shared display. Its Why
records the product requirements, the choices behind them, the division of
implementation responsibilities and the shared-link compatibility contract.

- [Requirements](requirements) define the product obligations. Tests cite the
  requirements they verify with `@verifies` and the requirement ID.
- [Decisions](decisions) preserve the rationale for significant choices.
- [Components](components) describe implementation ownership and dependencies.
- The [share-link contract](contracts/share-link/api.yaml) defines the setup
  exchanged in a URL and links to its wire format and structural schema.
- The [repository declaration](repository.yaml) identifies the checkout and
  locates its source, tests and documentation.

Follow the [Why specification](https://github.com/why-first/why/tree/main/spec)
when editing these files. Read the affected artifacts before changing behavior
or interfaces. Resolve discrepancies explicitly and update the relevant Why,
tests and reader documentation together. Keep proposals outside this directory.
