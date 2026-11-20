package main

import (
	"embed"
	"io/fs"
	"log"
	"os"
	"path/filepath"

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

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	configDir, err := os.UserConfigDir()
	if err != nil {
		return err
	}
	cfg := app.Config{
		Name:    appName,
		Version: version,
		DataDir: filepath.Join(configDir, appID),
	}

	dist, err := fs.Sub(assets, "frontend/dist/client")
	if err != nil {
		return err
	}

	wailsApp := application.New(app.Options(cfg, dist))
	wailsApp.Window.NewWithOptions(app.MainWindow(cfg))
	return wailsApp.Run()
}
