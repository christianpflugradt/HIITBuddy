"""Build the release candidate image for the platform of the job and verify that it serves the application."""

import os
import subprocess
import sys
import time
from http import HTTPStatus
from pathlib import Path
from typing import TYPE_CHECKING, cast
from urllib.error import URLError
from urllib.request import urlopen

if TYPE_CHECKING:
    from http.client import HTTPResponse

TAG = "hiitbuddy:candidate"
PORT = "18080"


def platform(target: str) -> str:
    return target.replace("-", "/", 1)


def labels(version: str, source: str) -> list[str]:
    return [
        "--label",
        f"org.opencontainers.image.version=v{version}",
        "--label",
        f"org.opencontainers.image.revision={source}",
    ]


def build(target: str, version: str, source: str) -> None:
    archive = Path(f"dist/hiitbuddy-{target}.tar")
    archive.parent.mkdir(exist_ok=True)
    _ = subprocess.run(
        [
            "docker",
            "buildx",
            "build",
            "--platform",
            platform(target),
            "--provenance=mode=max",
            "--sbom=true",
            *labels(version, source),
            "--output",
            f"type=oci,dest={archive}",
            ".",
        ],
        check=True,
    )


def load(target: str, version: str, source: str) -> None:
    """Loads the image of the platform for the smoke test; the layers come from the cache of the candidate build."""
    _ = subprocess.run(
        [
            "docker",
            "buildx",
            "build",
            "--platform",
            platform(target),
            "--provenance=false",
            "--sbom=false",
            "--load",
            "--tag",
            TAG,
            *labels(version, source),
            ".",
        ],
        check=True,
    )


def serves(url: str, attempts: int = 30, pause: float = 1.0) -> bool:
    for _ in range(attempts):
        try:
            with cast("HTTPResponse", urlopen(url, timeout=5)) as response:
                if response.status == HTTPStatus.OK and b"<html" in response.read().lower():
                    return True
        except (URLError, OSError):
            pass
        time.sleep(pause)
    return False


def smoke(target: str) -> None:
    container = subprocess.check_output(
        ["docker", "run", "--detach", "--rm", "--platform", platform(target), "--publish", f"127.0.0.1:{PORT}:8080", TAG], text=True
    ).strip()
    try:
        if not serves(f"http://127.0.0.1:{PORT}/"):
            message = "The candidate image does not serve the application"
            raise ValueError(message)
    finally:
        _ = subprocess.run(["docker", "stop", container], check=False)


def main() -> int:
    target, version, source = os.environ["RELEASE_TARGET"], os.environ["EXPECTED_RELEASE_VERSION"], os.environ["GITHUB_SHA"]
    build(target, version, source)
    load(target, version, source)
    smoke(target)
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as error:  # A crash is a technical failure, never a FAIL verdict.
        print(f"ERROR: {type(error).__name__}: {error}", file=sys.stderr)
        sys.exit(2)
