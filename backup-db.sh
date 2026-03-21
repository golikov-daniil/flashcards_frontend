#!/usr/bin/env bash
set -euo pipefail

CONTAINER_NAME="${CONTAINER_NAME:-flashcard-mysql}"
VOLUME_NAME="${VOLUME_NAME:-flashcard_backend_mysql_data}"
BACKUP_DIR="${BACKUP_DIR:-./db-backups}"
MYSQL_ROOT_USER="${MYSQL_ROOT_USER:-root}"
MYSQL_ROOT_PASSWORD="${MYSQL_ROOT_PASSWORD:-rootpassword}"

TIMESTAMP="$(date +%F-%H%M%S)"
PHYSICAL_BACKUP_FILE="${BACKUP_DIR}/mysql-volume-full-${TIMESTAMP}.tar.gz"
LOGICAL_BACKUP_FILE="${BACKUP_DIR}/mysql-logical-full-${TIMESTAMP}.sql"

mkdir -p "${BACKUP_DIR}"

stopped_container=0
cleanup() {
  if [[ "${stopped_container}" -eq 1 ]]; then
    docker start "${CONTAINER_NAME}" >/dev/null
  fi
}
trap cleanup EXIT

echo "[1/4] Stopping ${CONTAINER_NAME} for physical backup..."
docker stop "${CONTAINER_NAME}" >/dev/null
stopped_container=1

echo "[2/4] Creating physical backup: ${PHYSICAL_BACKUP_FILE}"
docker run --rm \
  -v "${VOLUME_NAME}:/dbdata:ro" \
  -v "${PWD}/${BACKUP_DIR#./}:/backup" \
  alpine sh -c "tar czf /backup/$(basename "${PHYSICAL_BACKUP_FILE}") -C /dbdata ."

echo "[3/4] Starting ${CONTAINER_NAME}..."
docker start "${CONTAINER_NAME}" >/dev/null
stopped_container=0

echo "Waiting for MySQL to become ready..."
for _ in {1..60}; do
  if docker exec -i "${CONTAINER_NAME}" \
    mysqladmin ping -h127.0.0.1 -u"${MYSQL_ROOT_USER}" -p"${MYSQL_ROOT_PASSWORD}" --silent >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

if ! docker exec -i "${CONTAINER_NAME}" \
  mysqladmin ping -h127.0.0.1 -u"${MYSQL_ROOT_USER}" -p"${MYSQL_ROOT_PASSWORD}" --silent >/dev/null 2>&1; then
  echo "MySQL did not become ready in time." >&2
  exit 1
fi

echo "[4/4] Creating logical backup: ${LOGICAL_BACKUP_FILE}"
docker exec -i "${CONTAINER_NAME}" \
  mysqldump -h127.0.0.1 -u"${MYSQL_ROOT_USER}" -p"${MYSQL_ROOT_PASSWORD}" \
  --all-databases --routines --events --triggers --single-transaction \
  > "${LOGICAL_BACKUP_FILE}"

echo "Done. Backup files:"
ls -lh "${PHYSICAL_BACKUP_FILE}" "${LOGICAL_BACKUP_FILE}"
