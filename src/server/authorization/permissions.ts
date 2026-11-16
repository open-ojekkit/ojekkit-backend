import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { isPermissionCode, type PermissionCode } from "./catalog";

export interface PermissionRepository {
  permissionsForUser(userId: string, now?: Date): Promise<Set<PermissionCode>>;
}

export class SupabasePermissionRepository implements PermissionRepository {
  async permissionsForUser(userId: string, now = new Date()): Promise<Set<PermissionCode>> {
    if (!isSupabaseConfigured) {
      return new Set();
    }

    const nowIso = now.toISOString();
    const { data, error } = await getSupabaseAdmin()
      .from("user_permission_grants")
      .select("permission_code")
      .eq("user_id", userId)
      .is("revoked_at", null)
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`);

    if (error || !data) {
      return new Set();
    }

    const permissions = new Set<PermissionCode>();
    for (const row of data) {
      const code = row.permission_code;
      if (typeof code === "string" && isPermissionCode(code)) {
        permissions.add(code);
      }
    }
    return permissions;
  }
}

export class InMemoryPermissionRepository implements PermissionRepository {
  private readonly grants = new Map<string, Set<PermissionCode>>();

  constructor(initial?: Record<string, readonly PermissionCode[]>) {
    if (initial) {
      for (const [userId, codes] of Object.entries(initial)) {
        this.grants.set(userId, new Set(codes));
      }
    }
  }

  grant(userId: string, codes: readonly PermissionCode[]): void {
    const existing = this.grants.get(userId) ?? new Set<PermissionCode>();
    for (const code of codes) existing.add(code);
    this.grants.set(userId, existing);
  }

  async permissionsForUser(userId: string): Promise<Set<PermissionCode>> {
    return new Set(this.grants.get(userId) ?? []);
  }
}
