import type { User } from "@supabase/supabase-js";
import type { MiddlewareHandler } from "hono";
import { getSupabaseAdmin, isSupabaseConfigured } from "../lib/supabase";

export type AuthVariables = {
  user: User;
  accessToken: string;
};

export const requireAuth: MiddlewareHandler<{ Variables: AuthVariables }> = async (c, next) => {
  if (!isSupabaseConfigured) {
    return c.json({ error: "Auth unavailable: Supabase is not configured" }, 503);
  }

  const header = c.req.header("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
  if (!token) {
    return c.json({ error: "Missing or invalid Authorization header" }, 401);
  }

  const { data, error } = await getSupabaseAdmin().auth.getUser(token);
  if (error || !data.user) {
    return c.json({ error: "Invalid or expired token" }, 401);
  }

  c.set("user", data.user);
  c.set("accessToken", token);
  await next();
};
