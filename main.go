package main

import (
	"embed"
	"fmt"
	"io/fs"
	"log/slog"
	"os"
	"path/filepath"
	"runtime/debug"

	"github.com/wailsapp/wails/v3/pkg/application"

	"github.com/luviaGroup/go-boilerplate/internal/app"
)

const (
	appName = "Go Boilerplate"
	appID   = "com.luvia.goboilerplate"
)

// version is overridden at build time: -ldflags "-X main.version=1.0.0".
var version = "dev"

//go:embed all:frontend/dist/client
var assets embed.FS

//go:embed build/trayicon.png
var trayIcon []byte

func main() {
	// RAM-first GC tuning (kora-os): collect sooner, and treat 64 MiB as a soft
	// ceiling so an idle tray app hands memory back to the OS.
	debug.SetGCPercent(35)
	debug.SetMemoryLimit(64 << 20)

	cfg := app.Config{Name: appName, Version: version, DataDir: app.DataDir(appID), TrayIcon: trayIcon}
	if err := run(cfg); err != nil {
		reportStartupError(cfg.DataDir, err)
		os.Exit(1)
	}
}

func run(cfg app.Config) error {
	dist, err := fs.Sub(assets, "frontend/dist/client")
	if err != nil {
		return err
	}

	shell := app.NewShell(cfg)
	wailsApp := application.New(app.Options(cfg, dist, shell))
	shell.Attach(wailsApp)
	return wailsApp.Run()
}

// reportStartupError logs to stderr and to <DataDir>/startup.log, because GUI
// builds (notably Windows -H windowsgui) have no console to show stderr.
func reportStartupError(dataDir string, err error) {
	slog.Error("app failed to start", "error", err)
	if mkErr := os.MkdirAll(dataDir, 0o700); mkErr != nil {
		slog.Error("could not create data dir for startup log", "path", dataDir, "error", mkErr)
		return
	}
	logPath := filepath.Join(dataDir, "startup.log")
	if writeErr := os.WriteFile(logPath, fmt.Appendf(nil, "app failed to start: %v\n", err), 0o600); writeErr != nil {
		slog.Error("could not write startup log", "path", logPath, "error", writeErr)
	}
}
