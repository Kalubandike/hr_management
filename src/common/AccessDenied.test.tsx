import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import AccessDenied from "./AccessDenied";
import { renderWithProviders } from "@/test/test-utils";

describe("<AccessDenied />", () => {
  it("renders the default i18n title and description", () => {
    renderWithProviders(<AccessDenied />);

    // The `react-i18next` mock in `src/test/setup.ts` returns the fallback
    // string when one is provided, so we assert on the French copy.
    expect(
      screen.getByRole("heading", { level: 3, name: /accès refusé/i })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /vous n'avez pas les permissions nécessaires pour accéder à cette page/i
      )
    ).toBeInTheDocument();
  });

  it("renders the lock icon", () => {
    const { container } = renderWithProviders(<AccessDenied />);
    expect(container.querySelector("i.pi.pi-lock")).not.toBeNull();
  });

  it("overrides the title and description when props are provided", () => {
    renderWithProviders(
      <AccessDenied title="Forbidden" description="You cannot see employees." />
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Forbidden" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("You cannot see employees.")
    ).toBeInTheDocument();
  });

  it("wraps in a full-screen flex container by default", () => {
    const { container } = renderWithProviders(<AccessDenied />);
    expect(container.querySelector(".h-screen")).not.toBeNull();
  });

  it("renders inline (no h-screen wrapper) when fullScreen=false", () => {
    const { container } = renderWithProviders(<AccessDenied fullScreen={false} />);
    expect(container.querySelector(".h-screen")).toBeNull();
  });

  it("renders children inside the error state", () => {
    renderWithProviders(
      <AccessDenied>
        <button type="button">Retour</button>
      </AccessDenied>
    );
    expect(screen.getByRole("button", { name: /retour/i })).toBeInTheDocument();
  });
});
