import { describe, it, expect } from "vitest";
import TableSkeleton from "./TableSkeleton";
import { renderWithProviders } from "@/test/test-utils";

describe("<TableSkeleton />", () => {
  it("renders the default 5 rows × 4 columns plus a header", () => {
    const { container } = renderWithProviders(<TableSkeleton />);

    // PrimeReact Skeleton renders as a div with the `p-skeleton` class.
    const skeletons = container.querySelectorAll(".p-skeleton");
    // 4 header cells + 5 rows × 4 cells = 24.
    expect(skeletons.length).toBe(24);
  });

  it("respects the rows and columns props", () => {
    const { container } = renderWithProviders(
      <TableSkeleton rows={3} columns={2} />
    );
    // 2 header + 3 × 2 rows = 8.
    expect(container.querySelectorAll(".p-skeleton").length).toBe(8);
  });

  it("omits the header when showHeader=false", () => {
    const { container } = renderWithProviders(
      <TableSkeleton rows={2} columns={3} showHeader={false} />
    );
    // Only the body rows remain.
    expect(container.querySelectorAll(".p-skeleton").length).toBe(6);
  });

  it("forwards the className on the outer container", () => {
    const { container } = renderWithProviders(
      <TableSkeleton className="custom-class" />
    );
    expect(container.firstChild).toHaveClass("custom-class");
  });
});
