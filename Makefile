# Thin, discoverable front door. Build logic lives in Taskfile.yml / build/*.yml
# (Wails 3); targets here only call wails3, go and pnpm.

WAILS       ?= $(shell command -v wails3 2>/dev/null || echo $(HOME)/go/bin/wails3)
FE          := frontend
PNPM        := pnpm --dir $(FE)
STATICCHECK := honnef.co/go/tools/cmd/staticcheck@v0.8.2
GOVULNCHECK := golang.org/x/vuln/cmd/govulncheck@v1.10.0

.DEFAULT_GOAL := help
.PHONY: help install dev build package run bindings doctor \
        test test-go test-fe typecheck lint vuln check version clean

help: ## Show this help
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  \033[36m%-10s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install frontend dependencies
	$(PNPM) install

dev: ## Run the app with hot reload (Go + Vite)
	$(WAILS) dev -config ./build/config.yml

build: ## Production binary for this OS in bin/
	$(WAILS) build

package: ## Platform bundle (.app / installer / AppImage)
	$(WAILS) package

run: ## Build and run the binary
	$(WAILS) task run

bindings: ## Regenerate TypeScript bindings for Go services
	$(WAILS) generate bindings -ts -clean=true

doctor: ## Check the local Wails toolchain
	$(WAILS) doctor

test: test-go test-fe ## Run all tests

test-go: ## Go tests with the race detector
	go test -race -count=1 ./internal/...

test-fe: ## Frontend tests (Vitest)
	$(PNPM) test

typecheck: ## Route typegen + tsc
	$(PNPM) typecheck

lint: ## go vet + staticcheck
	go vet ./...
	go run $(STATICCHECK) . ./internal/...

vuln: ## Known-vulnerability scan (Go + npm prod deps)
	go run $(GOVULNCHECK) ./...
	$(PNPM) audit --prod

check: lint typecheck test vuln ## Everything CI should run

version: ## Set the app version: make version V=1.2.3
	@test -n "$(V)" || { echo "usage: make version V=1.2.3"; exit 1; }
	@sed -i.bak -E '/^info:/,/^[^[:space:]#]/ s/^([[:space:]]+version:[[:space:]]*).*/\1"$(V)" # The application version/' build/config.yml && rm build/config.yml.bak
	$(WAILS) task common:update:build-assets
	@echo "version -> $(V)"

clean: ## Remove build outputs (keeps frontend/dist/client/.gitkeep)
	rm -rf bin $(FE)/dist/server $(FE)/.react-router
	find $(FE)/dist/client -mindepth 1 ! -name .gitkeep -exec rm -rf {} +
