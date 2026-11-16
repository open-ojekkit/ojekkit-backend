export const PERMISSION_CODES = [
  "rides.estimate",
  "rides.request",
  "rides.accept",
  "rides.cancel",
  "drivers.location.write",
  "drivers.nearby.read",
  "access.permissions.manage",
] as const;

export type PermissionCode = (typeof PERMISSION_CODES)[number];

const PERMISSION_SET = new Set<string>(PERMISSION_CODES);

export function isPermissionCode(value: string): value is PermissionCode {
  return PERMISSION_SET.has(value);
}

export const PERMISSION_PRESETS = {
  passenger: [
    "rides.estimate",
    "rides.request",
    "rides.cancel",
    "drivers.nearby.read",
  ],
  driver: [
    "drivers.location.write",
    "rides.accept",
    "rides.cancel",
  ],
  admin: [...PERMISSION_CODES],
} as const satisfies Record<string, readonly PermissionCode[]>;

export type PermissionPreset = keyof typeof PERMISSION_PRESETS;
