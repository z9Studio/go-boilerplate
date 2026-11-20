package app_test

import (
	"os"
	"path/filepath"
	"runtime"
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

func TestDataDirUsesUserConfigDir(t *testing.T) {
	base, err := os.UserConfigDir()
	if err != nil {
		t.Skip("no user config dir on this machine")
	}

	if got, want := app.DataDir("com.example.demo"), filepath.Join(base, "com.example.demo"); got != want {
		t.Fatalf("DataDir() = %q, want %q", got, want)
	}
}

func TestDataDirFallsBackWhenConfigDirIsUnavailable(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("UserConfigDir reads %AppData% on Windows")
	}
	t.Setenv("HOME", "")
	t.Setenv("XDG_CONFIG_HOME", "")

	got := app.DataDir("com.example.demo")

	if want := filepath.Join(os.TempDir(), "com.example.demo"); got != want {
		t.Fatalf("DataDir() = %q, want fallback %q", got, want)
	}
}
