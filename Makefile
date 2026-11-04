WAILS ?= $(shell which wails 2>/dev/null || echo $(HOME)/go/bin/wails)
APP_PATH ?= build/bin/go-boilerplate.app

.PHONY: help dev build open build-bin clean start-api db-migrate

help:
	@echo "Available commands:"
	@echo "  make dev          - Run Desktop UI in dev mode (Hot-reload)"
	@echo "  make build        - Build packaged Wails Desktop app (.app)"
	@echo "  make open         - Open the built Desktop .app"
	@echo "  make build-bin    - Build standalone Go binary"
	@echo "  make start-api    - Start Echo REST API server"
	@echo "  make db-migrate   - Run database migrations"
	@echo "  make clean        - Clean build artifacts"

dev:
	@$(WAILS) dev

build:
	@$(WAILS) build

open:
	@open $(APP_PATH)

build-bin:
	@go build -o go-boilerplate .

clean:
	@rm -rf build/bin go-boilerplate

start-api:
	@go run . start public-api

db-migrate:
	@go run . db migrate
