#!/usr/bin/env python3
from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
import time
from pathlib import Path


PHYSICAL_RE = re.compile(r"^mysql-volume-full-(.+)\.tar\.gz$")
LOGICAL_RE = re.compile(r"^mysql-logical-full-(.+)\.sql$")


def env_or_default(name: str, default: str) -> str:
    return os.environ.get(name, default)


def run_docker(args: list[str], check: bool = True, capture: bool = False) -> subprocess.CompletedProcess[str]:
    result = subprocess.run(
        ["docker", *args],
        text=True,
        capture_output=capture,
    )
    if check and result.returncode != 0:
        command = " ".join(["docker", *args])
        raise RuntimeError(f"Docker command failed ({result.returncode}): {command}\n{result.stderr.strip()}")
    return result


def latest_file(pattern: str) -> Path | None:
    pattern_path = Path(pattern)
    parent = pattern_path.parent if str(pattern_path.parent) not in {"", "."} else Path(".")
    matches = sorted(parent.glob(pattern_path.name))
    return matches[-1].resolve() if matches else None


def timestamp_from_physical(path: Path) -> str:
    match = PHYSICAL_RE.match(path.name)
    if not match:
        raise ValueError(f"Invalid physical backup filename: {path.name}")
    return match.group(1)


def timestamp_from_logical(path: Path) -> str:
    match = LOGICAL_RE.match(path.name)
    if not match:
        raise ValueError(f"Invalid logical backup filename: {path.name}")
    return match.group(1)


def resolve_matching_logical(backup_dir: Path, physical_file: Path) -> Path | None:
    timestamp = timestamp_from_physical(physical_file)
    candidate = backup_dir / f"mysql-logical-full-{timestamp}.sql"
    return candidate.resolve() if candidate.is_file() else None


def wait_mysql_ready(container_name: str, mysql_root_user: str, mysql_root_password: str) -> None:
    for _ in range(90):
        result = run_docker(
            [
                "exec",
                container_name,
                "mysqladmin",
                "ping",
                "-h127.0.0.1",
                f"-u{mysql_root_user}",
                f"-p{mysql_root_password}",
                "--silent",
            ],
            check=False,
            capture=True,
        )
        if result.returncode == 0:
            return
        time.sleep(1)
    raise RuntimeError("MySQL did not become ready in time.")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Restore MySQL backups")
    parser.add_argument("--mode", choices=["physical", "logical", "both"], default="both")
    parser.add_argument("--physical-file")
    parser.add_argument("--logical-file")
    parser.add_argument("--yes", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()

    container_name = env_or_default("CONTAINER_NAME", "flashcard-mysql")
    volume_name = env_or_default("VOLUME_NAME", "flashcard_backend_mysql_data")
    backup_dir = Path(env_or_default("BACKUP_DIR", "./db-backups")).resolve()
    mysql_root_user = env_or_default("MYSQL_ROOT_USER", "root")
    mysql_root_password = env_or_default("MYSQL_ROOT_PASSWORD", "rootpassword")

    physical_file = Path(args.physical_file).resolve() if args.physical_file else None
    logical_file = Path(args.logical_file).resolve() if args.logical_file else None

    if args.mode in {"physical", "both"}:
        if physical_file is None:
            physical_file = latest_file(str(backup_dir / "mysql-volume-full-*.tar.gz"))
        if physical_file is None or not physical_file.is_file():
            raise RuntimeError("Physical backup file not found.")

    if args.mode in {"logical", "both"}:
        if logical_file is None:
            if args.mode == "both":
                assert physical_file is not None
                logical_file = resolve_matching_logical(backup_dir, physical_file)
                if logical_file is None:
                    raise RuntimeError(
                        f"Matching logical backup file not found for physical backup: {physical_file}"
                    )
            else:
                logical_file = latest_file(str(backup_dir / "mysql-logical-full-*.sql"))
        if logical_file is None or not logical_file.is_file():
            raise RuntimeError("Logical backup file not found.")

    run_docker(["inspect", container_name], capture=True)
    run_docker(["volume", "inspect", volume_name], capture=True)

    selected_timestamp = ""
    if physical_file is not None:
        selected_timestamp = timestamp_from_physical(physical_file)
    elif logical_file is not None:
        selected_timestamp = timestamp_from_logical(logical_file)

    print("This will restore MySQL data and can overwrite current DB state.")
    print(f"- container: {container_name}")
    print(f"- volume: {volume_name}")
    print(f"- mode: {args.mode}")
    if selected_timestamp:
        print(f"- selected backup timestamp: {selected_timestamp}")
    if physical_file is not None:
        print(f"- physical file: {physical_file}")
    if logical_file is not None:
        print(f"- logical file: {logical_file}")

    if not args.yes:
        confirm = input("Type RESTORE to continue: ")
        if confirm != "RESTORE":
            print("Cancelled.")
            return 1

    stopped_container = False
    try:
        if args.mode in {"physical", "both"}:
            assert physical_file is not None
            print(f"[1/3] Stopping {container_name} for physical restore...")
            run_docker(["stop", container_name])
            stopped_container = True

            print(f"[2/3] Restoring volume from {physical_file}")
            host_backup_dir = str(physical_file.parent)
            backup_name = physical_file.name
            run_docker(
                [
                    "run",
                    "--rm",
                    "-v",
                    f"{volume_name}:/dbdata",
                    "-v",
                    f"{host_backup_dir}:/backup:ro",
                    "alpine",
                    "sh",
                    "-c",
                    f"find /dbdata -mindepth 1 -delete && tar xzf /backup/{backup_name} -C /dbdata",
                ]
            )

            print(f"[3/3] Starting {container_name}...")
            run_docker(["start", container_name])
            stopped_container = False

            print("Waiting for MySQL to become ready...")
            wait_mysql_ready(container_name, mysql_root_user, mysql_root_password)

        if args.mode in {"logical", "both"}:
            assert logical_file is not None
            if args.mode == "logical":
                result = run_docker(["inspect", "-f", "{{.State.Running}}", container_name], capture=True)
                if result.stdout.strip() != "true":
                    print(f"Starting {container_name}...")
                    run_docker(["start", container_name])
                print("Waiting for MySQL to become ready...")
                wait_mysql_ready(container_name, mysql_root_user, mysql_root_password)

            print(f"Applying logical backup from {logical_file}")
            temp_sql = "/tmp/restore.sql"
            run_docker(["cp", str(logical_file), f"{container_name}:{temp_sql}"])
            run_docker(
                [
                    "exec",
                    container_name,
                    "mysql",
                    "-h127.0.0.1",
                    f"-u{mysql_root_user}",
                    f"-p{mysql_root_password}",
                    "-e",
                    f"source {temp_sql}",
                ]
            )
            run_docker(["exec", container_name, "rm", "-f", temp_sql])

        print("Restore completed successfully.")
        return 0
    finally:
        if stopped_container:
            run_docker(["start", container_name], check=False)


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        raise SystemExit(130)
    except Exception as exc:
        print(str(exc), file=sys.stderr)
        raise SystemExit(1)
