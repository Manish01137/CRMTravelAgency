#!/bin/sh
# Runs inside the certbot container (see docker-compose.prod.yml).
#
# Every 5 minutes: if the shared LinkTree domain (LINKTREE_DOMAIN, set in
# docker-compose.prod.yml) or its www. has no SSL certificate yet, get one.
# nginx reads the certificate by domain name on every connection, so nothing
# needs reloading. While the DNS isn't ready, a domain is retried at most once
# an hour (Let's Encrypt limits failed attempts). Twice a day, renew
# certificates close to expiry.

# `docker compose run --rm certbot certbot renew ...` (the renewal cron and the
# manual steps in DEPLOYMENT_VPS.md) passes a command — run it as before.
if [ "$#" -gt 0 ]; then
  exec "$@"
fi

LIVE=/etc/letsencrypt/live
STATE=/etc/letsencrypt/joinetra-domains
mkdir -p "$STATE"
last_renew=0

# nginx reads these certificates in its worker process (user "nginx",
# gid 101 in the nginx:alpine image), not as root — so let that group read
# this domain's key. certbot keeps the key's group and mode when it renews.
# The main joinetra.com key isn't touched (nginx loads it as root at start).
NGINX_GID=101
allow_nginx() {
  chmod 755 /etc/letsencrypt/live /etc/letsencrypt/archive 2>/dev/null
  [ -d "/etc/letsencrypt/archive/$1" ] || return 0
  chmod 755 "/etc/letsencrypt/archive/$1" "/etc/letsencrypt/live/$1" 2>/dev/null
  chgrp "$NGINX_GID" /etc/letsencrypt/archive/"$1"/privkey*.pem 2>/dev/null
  chmod 640 /etc/letsencrypt/archive/"$1"/privkey*.pem 2>/dev/null
}

trap exit TERM

while :; do
  domains=""
  [ -n "$LINKTREE_DOMAIN" ] && domains="$LINKTREE_DOMAIN www.$LINKTREE_DOMAIN"
  for d in $domains; do
    # Only plain domain names.
    case "$d" in *[!a-z0-9.-]* | "" | .* | *..*) continue ;; esac
    allow_nginx "$d"
    [ -f "$LIVE/$d/fullchain.pem" ] && continue
    failed="$STATE/$d.failed"
    if [ -f "$failed" ] && [ $(( $(date +%s) - $(cat "$failed") )) -lt 3600 ]; then
      continue
    fi
    echo "[domains] requesting a certificate for $d"
    if certbot certonly --webroot -w /var/www/certbot -d "$d" --cert-name "$d" \
      --non-interactive --agree-tos --register-unsafely-without-email --keep-until-expiring; then
      rm -f "$failed"
      allow_nginx "$d"
      echo "[domains] $d is ready"
    else
      date +%s > "$failed"
      echo "[domains] $d failed — is its DNS pointing at this server? Retrying in an hour."
    fi
  done

  now=$(date +%s)
  if [ $(( now - last_renew )) -gt 43200 ]; then
    certbot renew --webroot -w /var/www/certbot --quiet
    last_renew=$now
  fi

  sleep 300 &
  wait $!
done
