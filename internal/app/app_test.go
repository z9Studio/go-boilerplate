package app_test

import (
	"path/filepath"
	"testing"
	"testing/fstest"

	"github.com/luviaGroup/go-boilerplate/internal/app"
	"github.com/luviaGroup/go-boilerplate/internal/settings"
	"github.com/luviaGroup/go-boilerplate/internal/system"
)

func TestOptionsBindsFrontendServices(t *testing.T) {
	cfg := app.Config{Name: "Demo", Version: "0.1.0", DataDir: t.TempDir()}

	opts := app.Options(cfg, fstest.MapFS{})

	if opts.Name != "Demo" {
		t.Fatalf("Name = %q, want %q", opts.Name, "Demo")
	}
	var gotSystem, gotSettings bool
	for _, svc := range opts.Services {
		switch svc.Instance().(type) {
		case *system.Service:
			gotSystem = true
		case *settings.Service:
			gotSettings = true
		}
	}
	if !gotSystem || !gotSettings {
		t.Fatalf("services bound: system=%v settings=%v, want both", gotSystem, gotSettings)
	}
}

func TestSettingsPathLivesInDataDir(t *testing.T) {
	cfg := app.Config{DataDir: "/data/demo"}

	if got, want := cfg.SettingsPath(), filepath.Join("/data/demo", "settings.json"); got != want {
		t.Fatalf("SettingsPath() = %q, want %q", got, want)
	}
}
