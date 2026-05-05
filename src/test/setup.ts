import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

/**
 * Global test setup.
 *
 * - Wires `@testing-library/jest-dom` matchers into Vitest's `expect`.
 * - Resets the DOM after every test so Testing Library queries do not leak
 *   between cases.
 * - Mocks `react-i18next` with a deterministic `t()` that returns the
 *   fallback string when one is provided and the key otherwise. This lets
 *   us assert on the French fallback copy without loading the real i18n
 *   backend in every test.
 */

afterEach(() => {
  cleanup();
});

vi.mock("react-i18next", () => {
  const t = (key: string, fallback?: unknown) => {
    if (typeof fallback === "string") return fallback;
    if (fallback && typeof fallback === "object" && "defaultValue" in fallback) {
      const dv = (fallback as { defaultValue?: unknown }).defaultValue;
      if (typeof dv === "string") return dv;
    }
    return key;
  };

  return {
    useTranslation: () => ({
      t,
      i18n: {
        changeLanguage: vi.fn(),
        language: "fr",
      },
    }),
    Trans: ({ children }: { children?: React.ReactNode }) => children,
    initReactI18next: {
      type: "3rdParty",
      init: () => {},
    },
  };
});
