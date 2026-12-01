#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/go_blog"
APP_USER="goblog"
APP_GROUP="goblog"

if [[ "$EUID" -ne 0 ]]; then
    echo "Please run this script as root."
    exit 1
fi

if [[ ! -d "$APP_DIR" ]]; then
    echo "Application directory not found."
    exit 1
fi

echo "Restoring ownership..."
chown -R "$APP_USER:$APP_GROUP" "$APP_DIR"

echo "Restoring static website permissions..."
find "$APP_DIR/dist" -type d -exec chmod 755 {} +
find "$APP_DIR/dist" -type f -exec chmod 644 {} +

echo "Restoring asset permissions..."
find "$APP_DIR/assets" -type d -exec chmod 755 {} +
find "$APP_DIR/assets" -type f -exec chmod 644 {} +

echo "Restoring executable permissions..."
chmod 755 "$APP_DIR/go_blog_admin"

echo "Permissions successfully restored."
