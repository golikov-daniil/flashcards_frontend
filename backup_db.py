#!/usr/bin/env python3
from __future__ import annotations

import os
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path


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


def wait_mysql_ready(container_name: str, mysql_root_user: str, mysql_root_password: str) -> None:
    for _ in range(60):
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


def main() -> int:
    container_name = env_or_default("CONTAINER_NAME", "flashcard-mysql")
    volume_name = env_or_default("VOLUME_NAME", "flashcard_backend_mysql_data")
    backup_dir = Path(env_or_default("BACKUP_DIR", "./db-backups")).resolve()
    mysql_root_user = env_or_default("MYSQL_ROOT_USER", "root")
    mysql_root_password = env_or_default("MYSQL_ROOT_PASSWORD", "rootpassword")

    timestamp = datetime.now().strftime("%Y-%m-%d-%H%M%S")
    physical_backup_file = backup_dir / f"mysql-volume-full-{timestamp}.tar.gz"
    logical_backup_file = backup_dir / f"mysql-logical-full-{timestamp}.sql"

    backup_dir.mkdir(parents=True, exist_ok=True)

    stopped_container = False
    try:
        print(f"[1/4] Stopping {container_name} for physical backup...")
        run_docker(["stop", container_name])
        stopped_container = True

        print(f"[2/4] Creating physical backup: {physical_backup_file}")
        run_docker(
            [
                "run",
                "--rm",
                "-v",
                f"{volume_name}:/dbdata:ro",
                "-v",
                f"{backup_dir}:/backup",
                "alpine",
                "sh",
                "-c",
                f"tar czf /backup/{physical_backup_file.name} -C /dbdata .",
            ]
        )

        print(f"[3/4] Starting {container_name}...")
        run_docker(["start", container_name])
        stopped_container = False

        print("Waiting for MySQL to become ready...")
        wait_mysql_ready(container_name, mysql_root_user, mysql_root_password)

        print(f"[4/4] Creating logical backup: {logical_backup_file}")
        result = run_docker(
            [
                "exec",
                "-i",
                container_name,
                "mysqldump",
                "-h127.0.0.1",
                f"-u{mysql_root_user}",
                f"-p{mysql_root_password}",
                "--all-databases",
                "--routines",
                "--events",
                "--triggers",
                "--single-transaction",
            ],
            capture=True,
        )
        logical_backup_file.write_text(result.stdout, encoding="utf-8")

        print("Done. Backup files:")
        print(f"- {physical_backup_file}")
        print(f"- {logical_backup_file}")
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
