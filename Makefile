# Thin, discoverable front door. Build logic lives in Taskfile.yml / build/*.yml
# (Wails 3); targets here only call wails3, go and pnpm.

WAILS       ?= $(shell command -v wails3 2>/dev/null || echo $(HOME)/go/bin/wails3)
FE          := frontend
PNPM        := pnpm --dir $(FE)
GOLANGCI    := github.com/golangci/golangci-lint/v2/cmd/golangci-lint@v2.15.0
GOVULNCHECK := golang.org/x/vuln/cmd/govulncheck@v1.10.0
# Same single source as Taskfile.yml: info.version in build/config.yml (synced from CHANGELOG.md).
VERSION     := $(shell awk '/^info:/{f=1; next} f && /^[^[:space:]\#]/{f=0} f && /^[[:space:]]+version:/{v=$$2; gsub(/["\x27]/,"",v); print v; found=1; exit} END{if(!found) print "dev"}' build/config.yml)
# Headless server target (VPS): make build-server SERVER_OS=linux SERVER_ARCH=arm64
SERVER_OS   ?= linux
SERVER_ARCH ?= amd64
IMAGE       ?= go-boilerplate-server

.DEFAULT_GOAL := help
.PHONY: help install dev build package run bindings doctor ui serve build-server docker \
        test test-go test-fe typecheck lint vuln check sync sync-version bump-version rename clean

help: ## Show this help
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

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

ui: ## Build the frontend bundle (embedded by both binaries)
	$(PNPM) build

serve: ui ## Run the headless server locally (http://127.0.0.1:8088)
	go run -ldflags "-X main.version=$(VERSION)" ./cmd/server

build-server: ui ## Static headless server for a VPS → bin/server-$(SERVER_OS)-$(SERVER_ARCH)
	CGO_ENABLED=0 GOOS=$(SERVER_OS) GOARCH=$(SERVER_ARCH) go build -trimpath -buildvcs=false \
		-ldflags "-s -w -X main.version=$(VERSION)" -o bin/server-$(SERVER_OS)-$(SERVER_ARCH) ./cmd/server

docker: ## Headless server container image ($(IMAGE))
	docker build --build-arg VERSION=$(VERSION) -t $(IMAGE):$(VERSION) -t $(IMAGE):latest .

test: test-go test-fe ## Run all tests

test-go: ## Go tests with the race detector
	go test -race -count=1 ./internal/... ./cmd/... ./scripts/...

test-fe: ## Frontend tests (Vitest)
	$(PNPM) test

typecheck: ## Route typegen + tsc
	$(PNPM) typecheck

lint: ## golangci-lint (vet, staticcheck, errcheck, gosec, …) — same as CI
	go run $(GOLANGCI) run ./...

vuln: ## Known-vulnerability scan (Go + npm prod deps)
	go run $(GOVULNCHECK) ./...
	$(PNPM) audit --prod

check: lint typecheck test vuln ## Everything CI should run

sync: ## Propagate version (CHANGELOG.md) and brand (build/config.yml info:) everywhere
	go run ./scripts/sync-version
	$(WAILS) task common:update:build-assets

sync-version: sync ## Alias of sync

rename: ## Rename the project: make rename NAME=alo-system [DRY=1]
	@test -n "$(NAME)" || { echo "usage: make rename NAME=alo-system [DRY=1]"; exit 1; }
	go run ./scripts/rename $(if $(DRY),-dry-run) $(NAME)

bump-version: ## Bump the version: make bump-version BUMP=patch|minor|major|X.Y.Z
	@test -n "$(BUMP)" || { echo "usage: make bump-version BUMP=patch|minor|major|X.Y.Z"; exit 1; }
	go run ./scripts/sync-version $(BUMP)
	$(WAILS) task common:update:build-assets

clean: ## Remove build outputs (keeps frontend/dist/client/.gitkeep)
	rm -rf bin $(FE)/dist/server $(FE)/.react-router
	find $(FE)/dist/client -mindepth 1 ! -name .gitkeep -exec rm -rf {} +
