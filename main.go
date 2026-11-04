package main

import (
	"embed"
	"os"

	"github.com/luviaGroup/go-boilerplate/cmd"
	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/mac"
)

//go:embed all:frontend/dist
var assets embed.FS

var VERSION string = "2.2.2-default"

func main() {
	cmd.Version = VERSION

	// If subcommands are passed (e.g. db, start, task, version), run Cobra CLI
	if len(os.Args) > 1 && os.Args[1] != "desktop" {
		cmd.Execute()
		return
	}

	// Default to Wails Desktop Application
	runDesktop()
}

func runDesktop() {
	app := NewApp(assets)

	err := wails.Run(&options.App{
		Title:     "Go Boilerplate Desktop",
		Width:     1180,
		Height:    780,
		MinWidth:  900,
		MinHeight: 600,
		AssetServer: &assetserver.Options{
			Assets: assets,
		},
		BackgroundColour: &options.RGBA{R: 251, G: 251, B: 245, A: 255},
		OnStartup:        app.startup,
		OnShutdown:       app.shutdown,
		Bind: []interface{}{
			app,
		},
		Mac: &mac.Options{
			TitleBar:             mac.TitleBarHiddenInset(),
			Appearance:           mac.NSAppearanceNameAqua,
			WebviewIsTransparent: false,
			WindowIsTranslucent:  false,
		},
	})

	if err != nil {
		println("Error:", err.Error())
	}
}
