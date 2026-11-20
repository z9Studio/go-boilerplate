import { Browser, Events, System, Window } from "@wailsio/runtime";
import { Service as DesktopService } from "@bindings/desktop";
import { AppNavigate, SettingsChanged, UpdateAvailable } from "@bindings/events";
import { UI as NotifyUI } from "@bindings/notify";
import { Service as SettingsService, type Settings } from "@bindings/settings";
import { UI as ShortcutsService, type Binding } from "@bindings/shortcuts";
import { Service as StartupService } from "@bindings/startup";
import { Service as SystemService, type Info } from "@bindings/system";
import { UI as UpdaterUI, type Result as UpdateResult } from "@bindings/updater";

/**
 * Single entry point from the UI to the Go backend.
 * Stores call this instead of importing generated bindings directly,
 * so tests mock one module and binding regeneration touches one file.
 */
export const wailsBridge = {
  getSystemInfo: (): Promise<Info> => SystemService.Info(),
  getSettings: (): Promise<Settings> => SettingsService.Get(),
  updateSettings: (next: Settings): Promise<Settings> => SettingsService.Update(next),
  /** Launch at login (OS login item). */
  getLaunchAtLogin: (): Promise<boolean> => StartupService.LaunchAtLogin(),
  setLaunchAtLogin: (on: boolean): Promise<void> => StartupService.SetLaunchAtLogin(on),
  /** System-wide shortcuts (rebindable, persisted by Go). */
  listShortcuts: async (): Promise<Binding[]> => (await ShortcutsService.List()) ?? [],
  setShortcut: (id: string, accelerator: string): Promise<void> => ShortcutsService.Set(id, accelerator),
  resetShortcut: (id: string): Promise<void> => ShortcutsService.Reset(id),
  /** Opens a URL in the user's default browser / mail client. */
  openExternal: (url: string): Promise<void> => Browser.OpenURL(url),

  /** Host OS, read from the environment Wails injects (synchronous). */
  platform: (): "mac" | "windows" | "linux" => (System.IsMac() ? "mac" : System.IsWindows() ? "windows" : "linux"),

  /** Frameless window controls (Windows/Linux title bar). Close keeps the app in the tray. */
  windowMinimise: (): Promise<void> => Window.Minimise(),
  windowToggleMaximise: (): Promise<void> => Window.ToggleMaximise(),
  windowIsMaximised: (): Promise<boolean> => Window.IsMaximised(),
  windowClose: (): Promise<void> => Window.Close(),

  /** Spotlight → main window: shows (or creates) the main window at an in-app path. */
  openMain: (path: string): Promise<void> => DesktopService.OpenMain(path),
  hideSpotlight: (): Promise<void> => DesktopService.HideSpotlight(),
  /** Unread count on the app icon (macOS Dock); 0 clears it. */
  setBadge: (count: number): Promise<void> => DesktopService.SetBadge(count),
  /** Native OS notification; link (in-app path) opens on click. */
  notifyNative: (title: string, body: string, link = ""): Promise<void> => NotifyUI.Notify(title, body, link),
  checkForUpdates: (): Promise<UpdateResult> => UpdaterUI.CheckForUpdates(),

  /** Main window: Go asks to route somewhere (tray, spotlight). Returns unsubscribe. */
  onNavigate: (cb: (path: string) => void): (() => void) =>
    Events.On(AppNavigate, (e) => cb(e.data as string)),
  /** A newer release was found by the background check. Returns unsubscribe. */
  onUpdateAvailable: (cb: (result: UpdateResult) => void): (() => void) =>
    Events.On(UpdateAvailable, (e) => cb(e.data as UpdateResult)),
  /** Any window: settings were saved (possibly by another window). Returns unsubscribe. */
  onSettingsChanged: (cb: (settings: Settings) => void): (() => void) =>
    Events.On(SettingsChanged, (e) => cb(e.data as Settings)),
};
