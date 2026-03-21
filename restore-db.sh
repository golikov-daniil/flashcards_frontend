#!/usr/bin/env bash
set -euo pipefail

CONTAINER_NAME="${CONTAINER_NAME:-flashcard-mysql}"
VOLUME_NAME="${VOLUME_NAME:-flashcard_backend_mysql_data}"
BACKUP_DIR="${BACKUP_DIR:-./db-backups}"
MYSQL_ROOT_USER="${MYSQL_ROOT_USER:-root}"
MYSQL_ROOT_PASSWORD="${MYSQL_ROOT_PASSWORD:-rootpassword}"

MODE="both"
PHYSICAL_FILE=""
LOGICAL_FILE=""
ASSUME_YES=0

usage() {
  cat <<'EOF'
Usage:
  ./restore-db.sh [options]

Options:
  --mode <physical|logical|both>   Restore mode (default: both)
  --physical-file <path>           Physical backup .tar.gz file
  --logical-file <path>            Logical backup .sql file
  --yes                            Skip confirmation prompt
  --help                           Show this help

Defaults:
  If file paths are not provided, latest matching files from ./db-backups are used.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode)
      MODE="${2:-}"
      shift 2
      ;;
    --physical-file)
      PHYSICAL_FILE="${2:-}"
      shift 2
      ;;
    --logical-file)
      LOGICAL_FILE="${2:-}"
      shift 2
      ;;
    --yes)
      ASSUME_YES=1
      shift
      ;;
    --help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ "${MODE}" != "physical" && "${MODE}" != "logical" && "${MODE}" != "both" ]]; then
  echo "Invalid mode: ${MODE}" >&2
  usage
  exit 1
fi

latest_file() {
  local pattern="$1"
  ls -1t ${pattern} 2>/dev/null | head -n 1 || true
}

if [[ "${MODE}" == "physical" || "${MODE}" == "both" ]]; then
  if [[ -z "${PHYSICAL_FILE}" ]]; then
    PHYSICAL_FILE="$(latest_file "${BACKUP_DIR}/mysql-volume-full-*.tar.gz")"
  fi
  if [[ -z "${PHYSICAL_FILE}" || ! -f "${PHYSICAL_FILE}" ]]; then
    echo "Physical backup file not found." >&2
    exit 1
  fi
fi

if [[ "${MODE}" == "logical" || "${MODE}" == "both" ]]; then
  if [[ -z "${LOGICAL_FILE}" ]]; then
    LOGICAL_FILE="$(latest_file "${BACKUP_DIR}/mysql-logical-full-*.sql")"
  fi
  if [[ -z "${LOGICAL_FILE}" || ! -f "${LOGICAL_FILE}" ]]; then
    echo "Logical backup file not found." >&2
    exit 1
  fi
fi

docker inspect "${CONTAINER_NAME}" >/dev/null
docker volume inspect "${VOLUME_NAME}" >/dev/null

echo "This will restore MySQL data and can overwrite current DB state."
echo "- container: ${CONTAINER_NAME}"
echo "- volume: ${VOLUME_NAME}"
echo "- mode: ${MODE}"
[[ -n "${PHYSICAL_FILE}" ]] && echo "- physical file: ${PHYSICAL_FILE}"
[[ -n "${LOGICAL_FILE}" ]] && echo "- logical file: ${LOGICAL_FILE}"

if [[ "${ASSUME_YES}" -ne 1 ]]; then
  read -r -p "Type RESTORE to continue: " CONFIRM
  if [[ "${CONFIRM}" != "RESTORE" ]]; then
    echo "Cancelled."
    exit 1
  fi
fi

stopped_container=0
cleanup() {
  if [[ "${stopped_container}" -eq 1 ]]; then
    docker start "${CONTAINER_NAME}" >/dev/null
  fi
}
trap cleanup EXIT

wait_mysql_ready() {
  for _ in {1..90}; do
    if docker exec -i "${CONTAINER_NAME}" \
      mysqladmin ping -h127.0.0.1 -u"${MYSQL_ROOT_USER}" -p"${MYSQL_ROOT_PASSWORD}" --silent >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done
  return 1
}

if [[ "${MODE}" == "physical" || "${MODE}" == "both" ]]; then
  echo "[1/3] Stopping ${CONTAINER_NAME} for physical restore..."
  docker stop "${CONTAINER_NAME}" >/dev/null
  stopped_container=1

  echo "[2/3] Restoring volume from ${PHYSICAL_FILE}"
  docker run --rm -i \
    -v "${VOLUME_NAME}:/dbdata" \
    alpine sh -c 'find /dbdata -mindepth 1 -delete && tar xzf - -C /dbdata' \
    < "${PHYSICAL_FILE}"

  echo "[3/3] Starting ${CONTAINER_NAME}..."
  docker start "${CONTAINER_NAME}" >/dev/null
  stopped_container=0

  echo "Waiting for MySQL to become ready..."
  if ! wait_mysql_ready; then
    echo "MySQL did not become ready in time after physical restore." >&2
    exit 1
  fi
fi

if [[ "${MODE}" == "logical" || "${MODE}" == "both" ]]; then
  if [[ "${MODE}" == "logical" ]]; then
    if [[ "$(docker inspect -f '{{.State.Running}}' "${CONTAINER_NAME}")" != "true" ]]; then
      echo "Starting ${CONTAINER_NAME}..."
      docker start "${CONTAINER_NAME}" >/dev/null
    fi
    echo "Waiting for MySQL to become ready..."
    if ! wait_mysql_ready; then
      echo "MySQL did not become ready in time before logical restore." >&2
      exit 1
    fi
  fi

  echo "Applying logical backup from ${LOGICAL_FILE}"
  docker exec -i "${CONTAINER_NAME}" \
    mysql -h127.0.0.1 -u"${MYSQL_ROOT_USER}" -p"${MYSQL_ROOT_PASSWORD}" \
    < "${LOGICAL_FILE}"
fi

echo "Restore completed successfully."
