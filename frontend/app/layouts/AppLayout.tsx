import { IconHome, IconSettings } from "@tabler/icons-react";
import { NavLink, Outlet } from "react-router";
import { cn } from "@/lib/utils";
import { useI18n } from "@/context/I18nContext";
import { buttonVariants } from "@/components/ui/button";
import { SpotlightDialog } from "@/components/spotlight/SpotlightDialog";
import { TitleBar } from "./TitleBar";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: IconHome },
  { to: "/settings", label: "Settings", icon: IconSettings },
];

export function AppLayout() {
  const { t } = useI18n();

  return (
    <div className="flex h-screen bg-background text-foreground">
      <aside className="flex w-56 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground">
        {/* Space for the macOS traffic lights; dragging here moves the window. */}
        <div className="h-12 shrink-0 [--wails-draggable:drag]" />
        <nav className="grid gap-1 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                cn(buttonVariants({ variant: isActive ? "secondary" : "ghost" }), "justify-start gap-2")
              }
            >
              <Icon aria-hidden size={16} />
              {t(label)}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <TitleBar />
        <div className="p-8">
          <Outlet />
        </div>
      </main>
      <SpotlightDialog />
    </div>
  );
}
