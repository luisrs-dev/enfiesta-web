#!/usr/bin/env bash
set -euo pipefail

check_route() {
  local status
  status=$(curl -sS --max-time 15 -o /dev/null -w '%{http_code}' "https://enfiesta.cl$1")
  printf '%s %s\n' "$1" "$status"
  test "$status" = "$2"
}

check_route / 200
check_route /sitemap-index.xml 200
check_route /utalca/ 200
check_route /upload-videos/ 401
check_route /wp-login.php 404
check_route /wp-json/ 404
