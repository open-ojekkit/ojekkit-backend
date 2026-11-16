import { describe, expect, it } from "bun:test";
import { authorizePermission, AuthorizationError, requirePermission } from "./authority";
import { PERMISSION_PRESETS } from "./catalog";
import { InMemoryPermissionRepository } from "./permissions";

describe("authorization authority", () => {
  it("denies unauthenticated users by default", async () => {
    const repo = new InMemoryPermissionRepository();
    const decision = await authorizePermission(null, "rides.estimate", undefined, repo);
    expect(decision.allowed).toBe(false);
  });

  it("denies unknown permission codes", async () => {
    const repo = new InMemoryPermissionRepository({ u1: PERMISSION_PRESETS.admin });
    const decision = await authorizePermission("u1", "unknown.perm", undefined, repo);
    expect(decision.allowed).toBe(false);
  });

  it("enforces passenger vs driver preset boundaries", async () => {
    const repo = new InMemoryPermissionRepository({
      passenger1: PERMISSION_PRESETS.passenger,
      driver1: PERMISSION_PRESETS.driver,
    });

    const passengerEstimate = await authorizePermission("passenger1", "rides.estimate", undefined, repo);
    const passengerAccept = await authorizePermission("passenger1", "rides.accept", undefined, repo);
    const driverAccept = await authorizePermission("driver1", "rides.accept", undefined, repo);

    expect(passengerEstimate.allowed).toBe(true);
    expect(passengerAccept.allowed).toBe(false);
    expect(driverAccept.allowed).toBe(true);
  });

  it("denies unverified driver context even with grant", async () => {
    const repo = new InMemoryPermissionRepository({ driver1: PERMISSION_PRESETS.driver });
    const decision = await authorizePermission(
      "driver1",
      "rides.accept",
      { driverVerified: false },
      repo,
    );
    expect(decision.allowed).toBe(false);
  });

  it("throws AuthorizationError(403) when requirePermission fails", async () => {
    const repo = new InMemoryPermissionRepository({ passenger1: PERMISSION_PRESETS.passenger });
    await expect(
      requirePermission("passenger1", "rides.accept", undefined, repo),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });
});
