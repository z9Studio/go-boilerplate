import type { ReactNode } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { ThemeWatcher } from "@/components/ThemeWatcher";
import { useSettingsStore } from "@/stores/settingsStore";
import type { Route } from "./+types/root";
import "./index.css";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Go Boilerplate</title>
        <Meta />
        <Links />
      </head>
      <body className="select-none antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

// Prime global stores before the first paint so the theme never flashes.
export async function clientLoader() {
  await useSettingsStore.getState().load();
  return null;
}

// Shown while the first clientLoader runs (SPA mode has no server render).
export function HydrateFallback() {
  return null;
}

export default function App() {
  return (
    <>
      <ThemeWatcher />
      <Outlet />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Unknown error";

  return (
    <main className="grid h-screen place-items-center p-8">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 font-mono text-sm text-muted-foreground">{message}</p>
      </div>
    </main>
  );
}
