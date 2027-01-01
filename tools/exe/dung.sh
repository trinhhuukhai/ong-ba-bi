#!/bin/sh
# Dựng BaBi.exe từ thư mục game/. Cần Go. Cách chạy: sh tools/exe/dung.sh [thư mục ra]
set -e
G=$(cd "$(dirname "$0")/../.." && pwd); RA=${1:-$G}; mkdir -p "$RA"; RA=$(cd "$RA" && pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cp "$G/tools/exe/main.go" "$T/"; cp -r "$G/game" "$T/game"; rm -rf "$T/game/nhe"; cd "$T"
go mod init babi >/dev/null 2>&1; GOFLAGS=-mod=mod go run github.com/akavel/rsrc@v0.10.2 -arch amd64 -ico "$G/tools/exe/babi.ico" -o babi_windows_amd64.syso; go get github.com/jchv/go-webview2@latest >/dev/null 2>&1
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go mod tidy >/dev/null 2>&1
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o "$RA/BaBi.exe" .
ls -la "$RA/BaBi.exe"
