/* eslint-disable react-refresh/only-export-components -- test helper, not an HMR boundary. */
import { render, type RenderOptions } from "@testing-library/react";
import { PrimeReactProvider } from "primereact/api";
import type { ReactElement, ReactNode } from "react";

/**
 * Minimal render helper. Wraps a node in `PrimeReactProvider` so PrimeReact
 * components that rely on the context (Tooltip, OverlayPanel, …) still work
 * under jsdom.
 *
 * Router / React Query / Redux are intentionally NOT wired here. Tests that
 * need them can compose their own wrapper — most shared components are pure
 * presentational and do not require those providers.
 */
function AllProviders({ children }: { children: ReactNode }) {
  return <PrimeReactProvider>{children}</PrimeReactProvider>;
}

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

export * from "@testing-library/react";
