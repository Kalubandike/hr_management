import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EmptyState from "./EmptyState";
import { renderWithProviders } from "@/test/test-utils";

describe("<EmptyState />", () => {
  it("renders the title and the default empty icon", () => {
    const { container } = renderWithProviders(<EmptyState title="No data yet" />);

    expect(
      screen.getByRole("heading", { level: 3, name: "No data yet" })
    ).toBeInTheDocument();

    // Default icon is `pi pi-inbox`.
    const icon = container.querySelector("i.pi.pi-inbox");
    expect(icon).not.toBeNull();
  });

  it("renders the description when provided", () => {
    renderWithProviders(
      <EmptyState title="No data" description="Try a different filter." />
    );
    expect(screen.getByText("Try a different filter.")).toBeInTheDocument();
  });

  it("does not render a CTA when only one of (actionLabel, onAction) is provided", () => {
    renderWithProviders(<EmptyState title="No data" actionLabel="Create" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders the CTA button and forwards clicks to onAction", async () => {
    const onAction = vi.fn();
    renderWithProviders(
      <EmptyState title="No data" actionLabel="Create" onAction={onAction} />
    );

    const button = screen.getByRole("button", { name: /create/i });
    await userEvent.click(button);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("uses the custom icon class when icon prop is provided", () => {
    const { container } = renderWithProviders(
      <EmptyState title="No employees" icon="pi pi-users" />
    );
    expect(container.querySelector("i.pi.pi-users")).not.toBeNull();
  });

  it("renders children below the CTA", () => {
    renderWithProviders(
      <EmptyState title="No data">
        <a href="/help">Help</a>
      </EmptyState>
    );
    expect(screen.getByRole("link", { name: "Help" })).toBeInTheDocument();
  });
});
