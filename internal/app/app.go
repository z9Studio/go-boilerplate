// Package app wires domain services into a Wails application.
package app

import (
	"io/fs"
	"os"
	"path/filepath"

	"github.com/wailsapp/wails/v3/pkg/application"

	"github.com/luviaGroup/go-boilerplate/internal/settings"
	"github.com/luviaGroup/go-boilerplate/internal/system"
)

// Config holds the values needed to build the application.
type Config struct {
	Name    string
	Version string
	DataDir string
}

// DataDir is the per-user directory for app data: the OS config dir
// (e.g. ~/Library/Application Support/<appID> on macOS), or the temp dir
// when the OS cannot provide one (e.g. $HOME unset), so the app still starts.
func DataDir(appID string) string {
	base, err := os.UserConfigDir()
	if err != nil {
		base = os.TempDir()
	}
	return filepath.Join(base, appID)
}

// SettingsPath is where user preferences are persisted.
func (c Config) SettingsPath() string {
	return filepath.Join(c.DataDir, "settings.json")
}

// Options builds the Wails application options. Every service listed here
// gets TypeScript bindings generated into frontend/bindings.
func Options(cfg Config, assets fs.FS) application.Options {
	return application.Options{
		Name: cfg.Name,
		Services: []application.Service{
			application.NewService(system.NewService(cfg.Name, cfg.Version)),
			application.NewService(settings.NewService(cfg.SettingsPath())),
		},
		Assets: application.AssetOptions{
			Handler: spaHandler(assets),
		},
		Mac: application.MacOptions{
			ApplicationShouldTerminateAfterLastWindowClosed: true,
		},
	}
}

// MainWindow describes the primary window.
func MainWindow(cfg Config) application.WebviewWindowOptions {
	return application.WebviewWindowOptions{
		Title:     cfg.Name,
		Width:     1100,
		Height:    720,
		MinWidth:  800,
		MinHeight: 500,
		Mac: application.MacWindow{
			InvisibleTitleBarHeight: 48,
			Backdrop:                application.MacBackdropTranslucent,
			TitleBar:                application.MacTitleBarHiddenInset,
		},
		URL: "/",
	}
}
