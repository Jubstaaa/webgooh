#!/bin/sh
set -eu

NODE_ENV=production PAYLOAD_SECRET="${PAYLOAD_SECRET:-schema-check}" \
    payload migrate:create schema-drift --skip-empty

drift=$(git status --porcelain -- src/migrations)
if [ -n "$drift" ]; then
    echo "$drift" >&2
    echo 'The Payload config no longer matches src/migrations. Create the migration with `bun run migrate:create <name>`, review it, and commit it.' >&2
    exit 1
fi
echo 'src/migrations matches the Payload config.'
