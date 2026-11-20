import { IconSearch, IconSettings } from "@tabler/icons-react";
import { NavLink } from "react-router";
import { LanguageToggle } from "@/components/LanguageToggle";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { SimpleTooltip } from "@/components/SimpleTooltip";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSpotlightStore } from "@/components/spotlight/spotlightStore";
import { useI18n } from "@/context/I18nContext";
import { cn } from "@/lib/utils";

/** Top bar: drag area for moving the window + global controls on the right. */
export function TitleBar() {
  const { t } = useI18n();
  const openSpotlight = useSpotlightStore((s) => s.open);

  return (
    <header className="flex h-12 shrink-0 items-center justify-end border-b px-3 [--wails-draggable:drag]">
      <div className="flex items-center gap-1 [--wails-draggable:no-drag]">
        <LanguageToggle />
        <ThemeToggle />
        <SimpleTooltip content={`${t("Search")} (⌘K)`}>
          <button
            type="button"
            aria-label={t("Search")}
            onClick={openSpotlight}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground active:scale-95"
          >
            <IconSearch size={16} stroke={1.75} />
          </button>
        </SimpleTooltip>
        <SimpleTooltip content={t("Settings")}>
          <NavLink
            to="/settings"
            aria-label={t("Settings")}
            className={({ isActive }) =>
              cn(
                "flex size-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground active:scale-95",
                isActive && "bg-accent text-foreground",
              )
            }
          >
            <IconSettings size={16} stroke={1.75} />
          </NavLink>
        </SimpleTooltip>
        <NotificationBell />
      </div>
    </header>
  );
}
