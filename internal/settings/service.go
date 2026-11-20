// Package settings persists user preferences as a JSON file.
package settings

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"log/slog"
	"os"
	"path/filepath"
	"sync"
)

// Theme is the UI color scheme preference.
type Theme string

const (
	ThemeSystem Theme = "system"
	ThemeLight  Theme = "light"
	ThemeDark   Theme = "dark"
)

// Valid reports whether t is a known theme.
func (t Theme) Valid() bool {
	switch t {
	case ThemeSystem, ThemeLight, ThemeDark:
		return true
	}
	return false
}

// ErrInvalidTheme is returned when a Theme is not one of the known values.
var ErrInvalidTheme = errors.New("invalid theme")

// Settings is the full set of user preferences.
type Settings struct {
	Theme Theme `json:"theme"`
}

// Defaults returns the settings used before anything is saved.
func Defaults() Settings {
	return Settings{Theme: ThemeSystem}
}

// Service is bound to the frontend via Wails.
type Service struct {
	path string
	mu   sync.Mutex
}

// NewService returns a Service that stores settings at path.
func NewService(path string) *Service {
	return &Service{path: path}
}

// Get returns the saved settings, or Defaults if none are saved.
//
// An unreadable or corrupt file, or unknown values, never fail the call: the UI must stay
// usable so the user can fix their preferences, and the next Update
// overwrites the bad file.
func (s *Service) Get() (Settings, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	data, err := os.ReadFile(s.path)
	if errors.Is(err, fs.ErrNotExist) {
		return Defaults(), nil
	}
	if err != nil {
		slog.Warn("settings file is unreadable, using defaults", "path", s.path, "error", err)
		return Defaults(), nil
	}

	out := Defaults()
	if err := json.Unmarshal(data, &out); err != nil {
		slog.Warn("settings file is corrupt, using defaults", "path", s.path, "error", err)
		return Defaults(), nil
	}
	return out.sanitized(), nil
}

// sanitized replaces invalid fields with their defaults.
func (s Settings) sanitized() Settings {
	if !s.Theme.Valid() {
		s.Theme = Defaults().Theme
	}
	return s
}

// Update saves next and returns the stored settings.
func (s *Service) Update(next Settings) (Settings, error) {
	if !next.Theme.Valid() {
		return Settings{}, fmt.Errorf("%w: %q", ErrInvalidTheme, next.Theme)
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	data, err := json.MarshalIndent(next, "", "  ")
	if err != nil {
		return Settings{}, fmt.Errorf("encode settings: %w", err)
	}
	if err := writeFileAtomic(s.path, data); err != nil {
		return Settings{}, fmt.Errorf("write settings: %w", err)
	}
	return next, nil
}

// writeFileAtomic writes data to a temp file and renames it over path,
// so a crash never leaves a half-written settings file behind.
func writeFileAtomic(path string, data []byte) error {
	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(dir, ".settings-*.json")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name()) // no-op after a successful rename

	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		return err
	}
	// Flush to disk before the rename, or a power loss can leave an empty file.
	if err := tmp.Sync(); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	return os.Rename(tmp.Name(), path)
}
