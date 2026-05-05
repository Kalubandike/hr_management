import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { RBACService } from "./rbacService";
import type { Permission, Group } from "@/types/user_app";

/**
 * Unit tests for the pure helpers on `RBACService`. These do not touch the
 * network — they exercise the permission/group matching logic that every
 * `useRBAC()` call ultimately depends on.
 */

const perm = (resource: string, action: string): Permission =>
  ({ resource, action } as Permission);

const group = (code: string): Group => ({ code } as Group);

describe("RBACService.hasPermission", () => {
  const permissions: Permission[] = [
    perm("employee", "read"),
    perm("employee", "create"),
    perm("Payroll", "READ"),
  ];

  it("returns true for an exact match", () => {
    expect(RBACService.hasPermission(permissions, "employee", "read")).toBe(true);
  });

  it("is case-insensitive on resource and action", () => {
    expect(RBACService.hasPermission(permissions, "EMPLOYEE", "READ")).toBe(true);
    expect(RBACService.hasPermission(permissions, "payroll", "read")).toBe(true);
  });

  it("returns false when the permission is missing", () => {
    expect(RBACService.hasPermission(permissions, "employee", "delete")).toBe(false);
    expect(RBACService.hasPermission(permissions, "contract", "read")).toBe(false);
  });

  it("returns false on an empty permissions list", () => {
    expect(RBACService.hasPermission([], "employee", "read")).toBe(false);
  });
});

describe("RBACService.hasAnyPermission / hasAllPermissions", () => {
  const permissions: Permission[] = [perm("employee", "read"), perm("contract", "read")];

  it("hasAnyPermission returns true when at least one matches", () => {
    expect(
      RBACService.hasAnyPermission(permissions, [
        { resource: "employee", action: "create" },
        { resource: "contract", action: "read" },
      ])
    ).toBe(true);
  });

  it("hasAnyPermission returns false when none match", () => {
    expect(
      RBACService.hasAnyPermission(permissions, [
        { resource: "employee", action: "delete" },
        { resource: "payroll", action: "read" },
      ])
    ).toBe(false);
  });

  it("hasAllPermissions requires every check to match", () => {
    expect(
      RBACService.hasAllPermissions(permissions, [
        { resource: "employee", action: "read" },
        { resource: "contract", action: "read" },
      ])
    ).toBe(true);

    expect(
      RBACService.hasAllPermissions(permissions, [
        { resource: "employee", action: "read" },
        { resource: "contract", action: "delete" },
      ])
    ).toBe(false);
  });
});

describe("RBACService.hasGroup / hasAnyGroup / hasAllGroups", () => {
  const groups: Group[] = [group("hr_admin"), group("manager")];

  it("hasGroup is case-insensitive", () => {
    expect(RBACService.hasGroup(groups, "HR_ADMIN")).toBe(true);
    expect(RBACService.hasGroup(groups, "manager")).toBe(true);
  });

  it("hasGroup returns false when the group is missing", () => {
    expect(RBACService.hasGroup(groups, "employee")).toBe(false);
  });

  it("hasAnyGroup / hasAllGroups behave correctly", () => {
    expect(RBACService.hasAnyGroup(groups, ["employee", "manager"])).toBe(true);
    expect(RBACService.hasAnyGroup(groups, ["employee", "auditor"])).toBe(false);
    expect(RBACService.hasAllGroups(groups, ["hr_admin", "manager"])).toBe(true);
    expect(RBACService.hasAllGroups(groups, ["hr_admin", "auditor"])).toBe(false);
  });
});

describe("RBACService.getResourcePermissions / getResourceActions / canAccessResource", () => {
  const permissions: Permission[] = [
    perm("employee", "read"),
    perm("employee", "create"),
    perm("contract", "read"),
  ];

  it("getResourcePermissions filters by resource", () => {
    const res = RBACService.getResourcePermissions(permissions, "employee");
    expect(res).toHaveLength(2);
  });

  it("getResourceActions returns the actions for a resource", () => {
    expect(RBACService.getResourceActions(permissions, "employee").sort()).toEqual([
      "create",
      "read",
    ]);
    expect(RBACService.getResourceActions(permissions, "missing")).toEqual([]);
  });

  it("canAccessResource is true when any action exists on the resource", () => {
    expect(RBACService.canAccessResource(permissions, "employee")).toBe(true);
    expect(RBACService.canAccessResource(permissions, "payroll")).toBe(false);
  });
});

describe("RBACService cache helpers", () => {
  const NOW = 1_700_000_000_000;
  const permissions: Permission[] = [perm("employee", "read")];
  const groups: Group[] = [group("hr_admin")];

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("getCachedPermissions returns null when nothing is cached", () => {
    expect(RBACService.getCachedPermissions()).toBeNull();
  });

  it("round-trips permissions through localStorage", () => {
    // @ts-expect-error — exercising private API deliberately to avoid an
    // integration test here. The behaviour is covered by the public getter.
    RBACService.cachePermissions({ permissions, groups });

    const cached = RBACService.getCachedPermissions();
    expect(cached).not.toBeNull();
    expect(cached!.permissions).toHaveLength(1);
    expect(cached!.groups).toHaveLength(1);
  });

  it("returns null once the cache has expired", () => {
    // @ts-expect-error — see above.
    RBACService.cachePermissions({ permissions, groups });

    // Advance past the 15-minute TTL defined in the service.
    vi.setSystemTime(NOW + 16 * 60 * 1000);
    expect(RBACService.getCachedPermissions()).toBeNull();
  });

  it("clearCache removes all entries", () => {
    // @ts-expect-error — see above.
    RBACService.cachePermissions({ permissions, groups });
    RBACService.clearCache();

    expect(localStorage.getItem("user_permissions")).toBeNull();
    expect(localStorage.getItem("user_groups")).toBeNull();
    expect(localStorage.getItem("rbac_cache_timestamp")).toBeNull();
  });
});
