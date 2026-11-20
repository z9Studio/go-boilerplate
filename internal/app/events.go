package app

import (
	"github.com/wailsapp/wails/v3/pkg/application"

	"github.com/luviaGroup/go-boilerplate/internal/settings"
)

// Custom events shared with the frontend (typed in frontend/bindings).
const (
	// EventNavigate tells the main window to route to a path (from spotlight/tray).
	EventNavigate = "app:navigate"
	// EventSettingsChanged broadcasts saved settings to every open window.
	EventSettingsChanged = "settings:changed"
)

// init is required here: Wails' binding generator only discovers events
// registered with constant names from init functions.
func init() {
	application.RegisterEvent[string](EventNavigate)
	application.RegisterEvent[settings.Settings](EventSettingsChanged)
}
