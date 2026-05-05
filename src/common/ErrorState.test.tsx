import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorState from "./ErrorState";
import { renderWithProviders } from "@/test/test-utils";

describe("<ErrorState />", () => {
  it("renders the default title and description when none are provided", () => {
    renderWithProviders(<ErrorState />);

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: /impossible de charger les données/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/une erreur est survenue lors du chargement/i)
    ).toBeInTheDocument();
  });

  it("renders the detail block when detail is provided", () => {
    renderWithProviders(<ErrorState detail="HTTP 500 — upstream timeout" />);
    expect(
      screen.getByText("HTTP 500 — upstream timeout")
    ).toBeInTheDocument();
  });

  it("renders a retry button and calls onRetry on click", async () => {
    const onRetry = vi.fn();
    renderWithProviders(<ErrorState onRetry={onRetry} />);

    const button = screen.getByRole("button", { name: /réessayer/i });
    await userEvent.click(button);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("uses the warning icon by default", () => {
    const { container } = renderWithProviders(<ErrorState />);
    expect(
      container.querySelector("i.pi.pi-exclamation-triangle")
    ).not.toBeNull();
  });

  it("supports a custom icon and retryIcon", () => {
    const { container } = renderWithProviders(
      <ErrorState icon="pi pi-ban" retryIcon="pi pi-sync" onRetry={() => {}} />
    );
    // Main icon is rendered as an <i>.
    expect(container.querySelector("i.pi.pi-ban")).not.toBeNull();
    // PrimeReact's Button renders its icon as a <span class="p-button-icon …">.
    expect(container.querySelector(".pi.pi-sync")).not.toBeNull();
  });

  it("renders children below the retry button", () => {
    renderWithProviders(
      <ErrorState>
        <a href="/support">Contact support</a>
      </ErrorState>
    );
    expect(
      screen.getByRole("link", { name: /contact support/i })
    ).toBeInTheDocument();
  });
});
