#!/usr/bin/env bash
set -euo pipefail

# Use gunicorn with uvicorn workers for production
exec gunicorn -k uvicorn.workers.UvicornWorker "app.main:app" \
  --bind 0.0.0.0:8000 \
  --workers ${WEB_CONCURRENCY:-2} \
  --worker-connections 1000 \
  --timeout 120 \
  --log-level info \
  --access-logfile - \
  --error-logfile -
