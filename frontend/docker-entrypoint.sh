#!/bin/sh
# docker-entrypoint.sh
# Replaces ${BACKEND_URL} in the nginx template with the actual env var value,
# then starts nginx. This allows the same image to work with any backend URL.

BACKEND_URL="${BACKEND_URL:-http://localhost:5000}"

echo "==> Backend URL: $BACKEND_URL"

# Generate nginx config from template
# Only replace $BACKEND_URL — leave nginx variables ($host, $uri etc.) untouched
envsubst '${BACKEND_URL}' < /etc/nginx/templates/nginx.conf.template > /etc/nginx/conf.d/default.conf

# Start nginx
exec nginx -g "daemon off;"
