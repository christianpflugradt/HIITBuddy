import json
import runpy
import tempfile
import unittest
from pathlib import Path
from typing import TYPE_CHECKING, cast

if TYPE_CHECKING:
    from collections.abc import Callable

count_metrics = runpy.run_path(str(Path(__file__).with_name("write-count-metrics.py")))
write_metrics = cast("Callable[[Path, Path, Path], None]", count_metrics["write_metrics"])
test_count = cast("Callable[[str], int]", count_metrics["test_count"])

SCC = [{"Name": "TypeScript", "Code": 1200}, {"Name": "JSON", "Code": 34}]
OUTPUT = """ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
"""


class WriteCountMetricsTest(unittest.TestCase):
    def test_writes_lines_of_code_and_test_counts_as_badge_metrics(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            _ = (root / "scc.json").write_text(json.dumps(SCC), encoding="utf-8")
            _ = (root / "output.txt").write_text(OUTPUT, encoding="utf-8")
            write_metrics(root / "scc.json", root / "output.txt", root / "out")
            loc = cast("object", json.loads((root / "out" / "loc.json").read_text(encoding="utf-8")))
            tests = cast("object", json.loads((root / "out" / "tests.json").read_text(encoding="utf-8")))
        self.assertEqual(loc, {"id": "loc", "label": "LOC", "value": 1234, "kind": "loc", "badge": True})
        self.assertEqual(tests, {"id": "tests", "label": "tests", "value": 12, "kind": "tests", "badge": True})

    def test_rejects_output_without_test_results(self) -> None:
        with self.assertRaises(ValueError):
            _ = test_count("running\n")

    def test_rejects_failed_tests(self) -> None:
        with self.assertRaises(ValueError):
            _ = test_count("ℹ tests 4\nℹ pass 3\nℹ fail 1\n")


if __name__ == "__main__":
    _ = unittest.main()
