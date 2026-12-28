#!/usr/bin/env python3
"""Deploy a frontend image without changing the API Compose project."""

import argparse
import os
import re
from pathlib import Path
import subprocess
import sys
import tempfile

DEPLOY_DIR = Path("/opt/flashcard")
IMAGE_TAG = re.compile(r"[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}\Z")


def read_settings(path):
    settings = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        key, separator, value = line.partition("=")
        if not separator or not key or not value:
            raise ValueError("Invalid entry in settings.env")
        settings[key] = value
    return settings


def deploy_frontend(tag):
    if not IMAGE_TAG.fullmatch(tag):
        raise ValueError("Invalid image tag")

    os.chdir(DEPLOY_DIR)
    settings = read_settings(DEPLOY_DIR / "settings.env")
    repository = settings["ECR_REPOSITORY"]
    image = f"{repository}:{tag}"
    environment = os.environ.copy()
    environment["FRONTEND_IMAGE"] = image

    # The temporary Docker configuration holds the ECR login only for this run.
    with tempfile.TemporaryDirectory(prefix="flashcard-frontend-docker-") as docker_config:
        environment["DOCKER_CONFIG"] = docker_config
        password = subprocess.run(
            ["aws", "ecr", "get-login-password", "--region", settings["AWS_REGION"]],
            check=True, capture_output=True, text=True,
        ).stdout
        subprocess.run(
            ["docker", "login", "--username", "AWS", "--password-stdin", repository.split("/")[0]],
            input=password, check=True, text=True, env=environment,
        )
        compose = ["docker", "compose", "-p", "flashcard-frontend", "-f", "frontend-compose.yaml"]
        subprocess.run([*compose, "pull"], check=True, env=environment)
        subprocess.run([*compose, "up", "-d"], check=True, env=environment)

    print(f"Started frontend image {image}.")


def main():
    parser = argparse.ArgumentParser(description="Deploy a frontend image already pushed to ECR.")
    parser.add_argument("image_tag", help="Immutable ECR image tag to deploy")
    args = parser.parse_args()
    try:
        deploy_frontend(args.image_tag)
    except (KeyError, OSError, ValueError, subprocess.CalledProcessError) as error:
        print(f"Frontend deployment failed: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
