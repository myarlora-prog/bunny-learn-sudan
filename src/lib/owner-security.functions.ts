import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { useSession } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SESSION_HOURS = 8;
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

type OwnerContext = {
  userId: string;
  supabase: { rpc: (fn: "has_owner_role" | "is_admin") => PromiseLike<{ data: unknown }> };
};

type SecurityRow = {
  user_id: string;
  primary_hash: string;
  recovery_hash: string;
  failed_attempts: number;
  locked_until: string | null;
};

type OwnerSession = { userId?: string; access?: "main" | "recovery" };

function sessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "nawabig-owner",
    maxAge: SESSION_HOURS * 60 * 60,
    cookie: { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/" },
  };
}

async function hashPassword(password: string): Promise<string> {
  const { pbkdf2Sync, randomBytes } = await import("node:crypto");
  const salt = randomBytes(16);
  const iterations = 210000;
  const hash = pbkdf2Sync(password, salt, iterations, 32, "sha256");
  return `pbkdf2_sha256$${iterations}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const { pbkdf2Sync, timingSafeEqual } = await import("node:crypto");
  const [algorithm, iterationsText, salt, expected] = stored.split("$");
  if (algorithm !== "pbkdf2_sha256" || !iterationsText || !salt || !expected) return false;
  const iterations = Number(iterationsText);
  if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 1000000) return false;
  const actual = pbkdf2Sync(password, Buffer.from(salt, "base64url"), iterations, 32, "sha256");
  const expectedBytes = Buffer.from(expected, "base64url");
  return actual.length === expectedBytes.length && timingSafeEqual(actual, expectedBytes);
}

async function assertOwnerRole(context: OwnerContext): Promise<void> {
  const { data } = await context.supabase.rpc("has_owner_role");
  if (data !== true) throw new Error("Forbidden");
}

async function securityRow(userId: string): Promise<SecurityRow | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("owner_security").select("user_id,primary_hash,recovery_hash,failed_attempts,locked_until").eq("user_id", userId).maybeSingle();
  if (error) throw new Error("تعذر قراءة إعدادات حماية المالك");
  return data;
}

async function saveSecurity(userId: string, patch: Record<string, unknown>): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("owner_security").update({ ...patch, updated_at: new Date().toISOString() }).eq("user_id", userId);
  if (error) throw new Error("تعذر حفظ إعدادات حماية المالك");
}

async function grantOwnerAccess(userId: string): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const expires = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000).toISOString();
  const { error } = await supabaseAdmin.from("owner_gate_grants").upsert({ user_id: userId, expires_at: expires, updated_at: new Date().toISOString() });
  if (error) throw new Error("تعذر فتح جلسة المالك");
}

/** Requires the database owner role, configured protection, and the encrypted owner session. */
export const requireOwnerAccess = createServerOnlyFn(async (context: OwnerContext): Promise<void> => {
  await assertOwnerRole(context);
  const row = await securityRow(context.userId);
  if (!row) throw new Error("Owner security setup required");
  const session = await useSession<OwnerSession>(sessionConfig());
  if (session.data.userId !== context.userId || session.data.access !== "main") throw new Error("Owner unlock required");
  const { data } = await context.supabase.rpc("is_admin");
  if (data !== true) throw new Error("Owner unlock expired");
});

function validPrimary(value: string): boolean {
  return value.length >= 10 && value.length <= 200 && !/^\s|\s$/.test(value);
}

function validRecovery(value: string): boolean {
  return value.length >= 12 && value.length <= 200 && !/^\s|\s$/.test(value);
}

export const getOwnerSecurityState = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: ownerRole } = await context.supabase.rpc("has_owner_role");
    if (ownerRole !== true) return { configured: false, unlocked: false, recoveryMode: false, forbidden: true };
    const row = await securityRow(context.userId);
    if (!row) return { configured: false, unlocked: false, recoveryMode: false };
    const session = await useSession<OwnerSession>(sessionConfig());
    const ownSession = session.data.userId === context.userId;
    if (ownSession && session.data.access === "recovery") return { configured: true, unlocked: false, recoveryMode: true };
    const { data: gateOpen } = await context.supabase.rpc("is_admin");
    return { configured: true, unlocked: ownSession && session.data.access === "main" && gateOpen === true, recoveryMode: false };
  });

export const setupOwnerSecurity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { password: string; recovery: string }) => input)
  .handler(async ({ data, context }) => {
    await assertOwnerRole(context);
    if (await securityRow(context.userId)) throw new Error("تم تعيين حماية المالك مسبقًا");
    if (!validPrimary(data.password) || !validRecovery(data.recovery) || data.password === data.recovery) {
      return { ok: false as const, error: "كلمة المرور 10 أحرف على الأقل، والاستعادة 12 حرفًا، ويجب أن تختلفا" };
    }
    const [primaryHash, recoveryHash] = await Promise.all([hashPassword(data.password), hashPassword(data.recovery)]);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("owner_security").insert({ user_id: context.userId, primary_hash: primaryHash, recovery_hash: recoveryHash });
    if (error) throw new Error("تعذر تعيين الحماية");
    await grantOwnerAccess(context.userId);
    const session = await useSession<OwnerSession>(sessionConfig());
    await session.update({ userId: context.userId, access: "main" });
    return { ok: true as const };
  });

export const unlockOwnerPanel = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { password: string; mode: "main" | "recovery" }) => input)
  .handler(async ({ data, context }) => {
    await assertOwnerRole(context);
    const row = await securityRow(context.userId);
    if (!row) return { ok: false as const, error: "لم تُعيّن كلمة مرور بعد", recovery: false };
    if (row.locked_until && Date.parse(row.locked_until) > Date.now()) {
      return { ok: false as const, error: `المحاولات متوقفة مؤقتًا حتى ${new Date(row.locked_until).toLocaleTimeString("ar")}`, recovery: false };
    }
    const valid = await verifyPassword(data.password, data.mode === "recovery" ? row.recovery_hash : row.primary_hash);
    if (!valid) {
      const attempts = row.failed_attempts + 1;
      const locked = attempts >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60000).toISOString() : null;
      await saveSecurity(context.userId, { failed_attempts: locked ? 0 : attempts, locked_until: locked });
      return { ok: false as const, error: locked ? "توقفت المحاولات 15 دقيقة بعد محاولات غير صحيحة" : "كلمة المرور غير صحيحة", recovery: false };
    }
    await saveSecurity(context.userId, { failed_attempts: 0, locked_until: null });
    const session = await useSession<OwnerSession>(sessionConfig());
    await session.update({ userId: context.userId, access: data.mode });
    if (data.mode === "main") await grantOwnerAccess(context.userId);
    return { ok: true as const, recovery: data.mode === "recovery" };
  });

export const resetOwnerPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { password: string }) => input)
  .handler(async ({ data, context }) => {
    await assertOwnerRole(context);
    if (!validPrimary(data.password)) return { ok: false as const, error: "كلمة المرور الجديدة يجب أن تكون 10 أحرف على الأقل" };
    const session = await useSession<OwnerSession>(sessionConfig());
    if (session.data.userId !== context.userId || session.data.access !== "recovery" || !(await securityRow(context.userId))) throw new Error("Recovery unlock required");
    await saveSecurity(context.userId, { primary_hash: await hashPassword(data.password), failed_attempts: 0, locked_until: null });
    await grantOwnerAccess(context.userId);
    await session.update({ userId: context.userId, access: "main" });
    return { ok: true as const };
  });

export const changeOwnerPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { currentPassword: string; password: string }) => input)
  .handler(async ({ data, context }) => {
    await requireOwnerAccess(context);
    if (!validPrimary(data.password)) return { ok: false as const, error: "كلمة المرور الجديدة يجب أن تكون 10 أحرف على الأقل" };
    const row = await securityRow(context.userId);
    if (!row || !(await verifyPassword(data.currentPassword, row.primary_hash))) return { ok: false as const, error: "كلمة المرور الحالية غير صحيحة" };
    await saveSecurity(context.userId, { primary_hash: await hashPassword(data.password), failed_attempts: 0, locked_until: null });
    return { ok: true as const };
  });

export const changeOwnerRecovery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { currentRecovery: string; recovery: string }) => input)
  .handler(async ({ data, context }) => {
    await requireOwnerAccess(context);
    if (!validRecovery(data.recovery)) return { ok: false as const, error: "كلمة الاستعادة الجديدة يجب أن تكون 12 حرفًا على الأقل" };
    const row = await securityRow(context.userId);
    if (!row || !(await verifyPassword(data.currentRecovery, row.recovery_hash))) return { ok: false as const, error: "كلمة الاستعادة الحالية غير صحيحة" };
    if (data.recovery === data.currentRecovery) return { ok: false as const, error: "اختر كلمة استعادة جديدة مختلفة" };
    await saveSecurity(context.userId, { recovery_hash: await hashPassword(data.recovery) });
    return { ok: true as const };
  });

export const lockOwnerPanel = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOwnerRole(context);
    const session = await useSession<OwnerSession>(sessionConfig());
    await session.clear();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("owner_gate_grants").delete().eq("user_id", context.userId);
    return { ok: true as const };
  });
