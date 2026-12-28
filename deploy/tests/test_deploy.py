import importlib.util
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch


SCRIPT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPT_DIR))
SPEC = importlib.util.spec_from_file_location("frontend_deploy", SCRIPT_DIR / "deploy.py")
frontend = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(frontend)


class FrontendDeploymentTest(unittest.TestCase):
    def test_deploys_only_the_frontend_project(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            (path / "settings.env").write_text(
                "AWS_REGION=us-west-2\nECR_REPOSITORY=example.ecr/flashcard-backend\n",
                encoding="utf-8",
            )
            calls = []

            def run(command, **kwargs):
                calls.append((command, kwargs))
                return subprocess.CompletedProcess(command, 0, "temporary-password\n", "")

            with (patch.object(frontend, "DEPLOY_DIR", path),
                  patch.object(frontend.os, "chdir"),
                  patch.object(frontend.subprocess, "run", side_effect=run)):
                frontend.deploy_frontend("frontend-123")

            compose_calls = [(command, kwargs) for command, kwargs in calls if command[:2] == ["docker", "compose"]]
            self.assertEqual([command[-1] for command, _ in compose_calls], ["pull", "-d"])
            self.assertTrue(all("flashcard-frontend" in command for command, _ in compose_calls))
            self.assertEqual(compose_calls[-1][1]["env"]["FRONTEND_IMAGE"], "example.ecr/flashcard-backend:frontend-123")

    def test_rejects_invalid_tag_before_calling_aws(self):
        with patch.object(frontend.subprocess, "run") as run:
            with self.assertRaisesRegex(ValueError, "Invalid image tag"):
                frontend.deploy_frontend("bad;command")
        run.assert_not_called()
