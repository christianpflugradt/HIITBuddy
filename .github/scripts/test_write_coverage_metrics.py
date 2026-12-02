import json
import runpy
import tempfile
import unittest
from pathlib import Path
from typing import TYPE_CHECKING, cast

if TYPE_CHECKING:
    from collections.abc import Callable

metrics = runpy.run_path(str(Path(__file__).with_name("write-coverage-metrics.py")))
write_metrics = cast("Callable[[Path, Path], None]", metrics["write_metrics"])

LCOV = """SF:dist/a.js
BRF:10
BRH:5
LH:30
LF:40
end_of_record
SF:dist/b.js
BRF:2
BRH:2
LH:10
LF:10
end_of_record
"""


class WriteCoverageMetricsTest(unittest.TestCase):
    def run_with(self, report: str) -> dict[str, dict[str, object]]:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            _ = (root / "lcov.info").write_text(report, encoding="utf-8")
            write_metrics(root / "lcov.info", root / "out")
            return {
                path.stem: cast("dict[str, object]", json.loads(path.read_text(encoding="utf-8"))) for path in (root / "out").glob("*.json")
            }

    def test_writes_report_totals_as_badge_metrics(self) -> None:
        result = self.run_with(LCOV)
        self.assertEqual(
            result["line-coverage"],
            {"id": "line-coverage", "label": "line coverage", "value": 80.0, "kind": "percent", "badge": True},
        )
        self.assertEqual(result["branch-coverage"]["value"], 58.33)
        self.assertEqual(result["branch-coverage"]["label"], "branch coverage")

    def test_reports_null_without_branches(self) -> None:
        result = self.run_with("SF:a.js\nLH:1\nLF:2\nend_of_record\n")
        self.assertIsNone(result["branch-coverage"]["value"])
        self.assertEqual(result["line-coverage"]["value"], 50.0)

    def test_reports_null_for_an_empty_report(self) -> None:
        self.assertIsNone(self.run_with("")["line-coverage"]["value"])


if __name__ == "__main__":
    _ = unittest.main()
