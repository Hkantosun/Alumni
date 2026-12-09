#!/bin/sh
# Applies pending database migrations before the app starts.
# RUN_MIGRATIONS=false skips this (for example when several replicas start at once).
set -e

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  node src/db/migrate.js
fi

exec "$@"
