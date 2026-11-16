import type { PermissionCode } from "./catalog";
import type { PermissionStrategy, StrategyInput } from "./types";

const defaultGrantStrategy: PermissionStrategy = {
  decide({ permission, grantedPermissions }: StrategyInput) {
    if (!grantedPermissions.has(permission)) {
      return { allowed: false, reason: `Missing permission: ${permission}` };
    }
    return { allowed: true };
  },
};

const driverActionStrategy: PermissionStrategy = {
  decide({ permission, grantedPermissions, context }: StrategyInput) {
    if (!grantedPermissions.has(permission)) {
      return { allowed: false, reason: `Missing permission: ${permission}` };
    }
    if (context?.driverVerified === false) {
      return { allowed: false, reason: "Driver verification is required." };
    }
    return { allowed: true };
  },
};

const STRATEGY_MAP: Partial<Record<PermissionCode, PermissionStrategy>> = {
  "drivers.location.write": driverActionStrategy,
  "rides.accept": driverActionStrategy,
};

export function strategyForPermission(permission: PermissionCode): PermissionStrategy {
  return STRATEGY_MAP[permission] ?? defaultGrantStrategy;
}
