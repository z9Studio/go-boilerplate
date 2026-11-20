package desktop

import (
	"errors"
	"fmt"
	"net/url"
	"strings"
	"unicode"
)

// ErrInvalidPath is returned when a path is not an in-app route.
var ErrInvalidPath = errors.New("invalid app path")

// lifecycle is what the service needs from a window (satisfied by *Lazy).
type lifecycle interface {
	Show(url string)
	Hide()
}

// Service is bound to the frontend via Wails: the spotlight window uses it to
// hand off to the main window.
type Service struct {
	main      lifecycle
	spotlight lifecycle
}

// NewService wires the service to the main and spotlight window lifecycles.
func NewService(main, spotlight *Lazy) *Service {
	return &Service{main: main, spotlight: spotlight}
}

// OpenMain hides spotlight and shows the main window at path (an in-app
// route such as "/settings"; empty keeps the current page).
func (s *Service) OpenMain(path string) error {
	if path != "" && !isAppPath(path) {
		return fmt.Errorf("%w: %q", ErrInvalidPath, path)
	}
	s.spotlight.Hide()
	s.main.Show(path)
	return nil
}

// HideSpotlight hides the spotlight window (Esc, or after running a command).
func (s *Service) HideSpotlight() {
	s.spotlight.Hide()
}

// isAppPath accepts only same-origin absolute routes: the JS side is untrusted
// input and must not be able to point the main window at another origin.
func isAppPath(p string) bool {
	if !strings.HasPrefix(p, "/") || strings.HasPrefix(p, "//") || strings.ContainsRune(p, '\\') {
		return false
	}
	if strings.IndexFunc(p, unicode.IsControl) >= 0 {
		return false
	}
	u, err := url.Parse(p)
	return err == nil && u.Scheme == "" && u.Host == ""
}
