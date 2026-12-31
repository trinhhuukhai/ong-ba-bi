#!/bin/sh
# Dựng BaBi.exe từ thư mục game/. Cần Go. Cách chạy: sh tools/exe/dung.sh [thư mục ra]
set -e
G=$(cd "$(dirname "$0")/../.." && pwd); RA=${1:-$G}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cp "$G/tools/exe/main.go" "$T/"; cp -r "$G/game" "$T/game"; cd "$T"
go mod init babi >/dev/null 2>&1; go get github.com/jchv/go-webview2@latest >/dev/null 2>&1
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go mod tidy >/dev/null 2>&1
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o "$RA/BaBi.exe" .
ls -la "$RA/BaBi.exe"
