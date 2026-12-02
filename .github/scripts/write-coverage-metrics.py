"""Write Node line and branch coverage from an LCOV report as metrics for the Statistics workflow."""

import json
import sys
from pathlib import Path

METRICS = (
    ("LH", "LF", "line-coverage", "line coverage"),
    ("BRH", "BRF", "branch-coverage", "branch coverage"),
)
ARGV_LENGTH = 3


def totals(lcov: str) -> dict[str, int]:
    sums: dict[str, int] = {}
    for line in lcov.splitlines():
        key, _, value = line.partition(":")
        if key in ("LH", "LF", "BRH", "BRF"):
            sums[key] = sums.get(key, 0) + int(value)
    return sums


def percentage(sums: dict[str, int], hit: str, found: str) -> float | None:
    return round(sums[hit] * 100 / sums[found], 2) if sums.get(found) else None


def write_metrics(lcov_path: Path, output_dir: Path) -> None:
    sums = totals(lcov_path.read_text(encoding="utf-8"))
    output_dir.mkdir(parents=True, exist_ok=True)
    for hit, found, metric_id, label in METRICS:
        metric = {"id": metric_id, "label": label, "value": percentage(sums, hit, found), "kind": "percent", "badge": True}
        _ = (output_dir / f"{metric_id}.json").write_text(json.dumps(metric, indent=2) + "\n", encoding="utf-8")


def main(argv: list[str]) -> int:
    if len(argv) != ARGV_LENGTH:
        print("Usage: write-coverage-metrics.py <lcov.info> <output-dir>", file=sys.stderr)
        return 2
    write_metrics(Path(argv[1]), Path(argv[2]))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv))
    except Exception as error:  # A crash is a technical failure, never a FAIL verdict.
        print(f"ERROR: {type(error).__name__}: {error}", file=sys.stderr)
        sys.exit(2)
