import type { PermissionCode } from "./catalog";

export type AuthorizationContext = {
  resourceOwnerId?: string;
  driverVerified?: boolean;
};

export type AuthorizationDecision =
  | { allowed: true }
  | { allowed: false; reason: string };

export type StrategyInput = {
  permission: PermissionCode;
  grantedPermissions: ReadonlySet<PermissionCode>;
  context?: AuthorizationContext;
};

export interface PermissionStrategy {
  decide(input: StrategyInput): AuthorizationDecision;
}
