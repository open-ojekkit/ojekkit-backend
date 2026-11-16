import { isPermissionCode, type PermissionCode } from "./catalog";
import { AuthorizationError } from "./errors";
import { SupabasePermissionRepository, type PermissionRepository } from "./permissions";
import { strategyForPermission } from "./registry";
import type { AuthorizationContext, AuthorizationDecision } from "./types";

export { AuthorizationError } from "./errors";

const defaultRepository: PermissionRepository = new SupabasePermissionRepository();

/** The single policy decision entry point used by domain APIs and services. */
export async function authorizePermission(
  userId: string | null | undefined,
  permission: string,
  context?: AuthorizationContext,
  repository: PermissionRepository = defaultRepository,
): Promise<AuthorizationDecision> {
  if (!userId) return { allowed: false, reason: "Authentication is required." };
  if (!isPermissionCode(permission)) return { allowed: false, reason: "Unknown permission." };

  const grantedPermissions = await repository.permissionsForUser(userId);
  return strategyForPermission(permission).decide({ permission, grantedPermissions, context });
}

export async function hasPermission(
  userId: string,
  permission: string,
  repository: PermissionRepository = defaultRepository,
): Promise<boolean> {
  const decision = await authorizePermission(userId, permission, undefined, repository);
  return decision.allowed;
}

export async function listUserPermissions(
  userId: string,
  repository: PermissionRepository = defaultRepository,
): Promise<PermissionCode[]> {
  if (!userId) return [];
  return [...(await repository.permissionsForUser(userId))].sort();
}

export async function requirePermission(
  userId: string | null | undefined,
  permission: string,
  context?: AuthorizationContext,
  repository: PermissionRepository = defaultRepository,
): Promise<void> {
  if (!userId) throw new AuthorizationError(401, "Authentication is required.");

  const decision = await authorizePermission(userId, permission, context, repository);
  if (!decision.allowed) {
    throw new AuthorizationError(403, decision.reason);
  }
}
