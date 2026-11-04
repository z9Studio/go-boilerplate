package main

import (
	"context"
	"embed"
	"fmt"
	"runtime"
	"time"

	wailsRuntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

// App manages backend desktop logic and exposes methods to Wails frontend.
type App struct {
	ctx    context.Context
	assets embed.FS
}

// NewApp creates a new App instance.
func NewApp(assets embed.FS) *App {
	return &App{
		assets: assets,
	}
}

// startup is called when Wails initializes.
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// shutdown is called when Wails terminates.
func (a *App) shutdown(ctx context.Context) {
}

// GetSystemInfo returns platform and runtime info.
func (a *App) GetSystemInfo() map[string]string {
	return map[string]string{
		"version":   VERSION,
		"goVersion": runtime.Version(),
		"os":        runtime.GOOS,
		"arch":      runtime.GOARCH,
		"time":      time.Now().Format("2006-01-02 15:04:05"),
	}
}

// Ping returns a greeting response to test Wails Go bindings.
func (a *App) Ping(name string) string {
	if name == "" {
		name = "Developer"
	}
	return fmt.Sprintf("Pong! Xin chào %s từ Go Boilerplate Desktop runtime lúc %s", name, time.Now().Format("15:04:05"))
}

// OpenBrowser opens URL in system default browser.
func (a *App) OpenBrowser(url string) {
	if a.ctx != nil {
		wailsRuntime.BrowserOpenURL(a.ctx, url)
	}
}

// SelectDirectory opens directory selection dialog.
func (a *App) SelectDirectory(title string) (string, error) {
	if a.ctx == nil {
		return "", nil
	}
	return wailsRuntime.OpenDirectoryDialog(a.ctx, wailsRuntime.OpenDialogOptions{
		Title: title,
	})
}

