//go:build !darwin

package desktop

// PinTrayNextToBattery is macOS-only (menu bar ordering); other trays are
// ordered by the OS or the user.
func PinTrayNextToBattery(string) {}
