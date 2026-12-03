import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/app-shell";
import {
  changeOwnerPassword,
  changeOwnerRecovery,
  getOwnerSecurityState,
  lockOwnerPanel,
  resetOwnerPassword,
  setupOwnerSecurity,
  unlockOwnerPanel,
} from "@/lib/owner-security.functions";

const inputClass = "w-full rounded-2xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary";

function PasswordInput({ label, value, onChange, autoComplete = "current-password" }: { label: string; value: string; onChange: (value: string) => void; autoComplete?: string }) {
  return <label className="block text-xs font-bold">{label}<input required minLength={autoComplete === "new-password" ? 10 : 1} type="password" dir="ltr" autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} className={`${inputClass} mt-2`} /></label>;
}

export function OwnerSecurityGate({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const getState = useServerFn(getOwnerSecurityState);
  const setup = useServerFn(setupOwnerSecurity);
  const unlock = useServerFn(unlockOwnerPanel);
  const reset = useServerFn(resetOwnerPassword);
  const state = useQuery({ queryKey: ["owner-security-state"], queryFn: () => getState() });
  const [password, setPassword] = useState("");
  const [recovery, setRecovery] = useState("");
  const [mode, setMode] = useState<"main" | "recovery">("main");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (state.data && "forbidden" in state.data && state.data.forbidden) void navigate({ to: "/curriculum", replace: true });
  }, [state.data, navigate]);

  const refresh = async () => {
    setPassword(""); setRecovery(""); setError("");
    await queryClient.invalidateQueries({ queryKey: ["owner-security-state"] });
  };

  const submitSetup = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await setup({ data: { password, recovery } });
      if (!result.ok) setError(result.error ?? "تعذر تعيين الحماية"); else await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "تعذر تعيين الحماية"); }
    finally { setBusy(false); }
  };

  const submitUnlock = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await unlock({ data: { password, mode } });
      if (!result.ok) setError(result.error ?? "كلمة المرور غير صحيحة"); else await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "تعذر فتح لوحة المالك"); }
    finally { setBusy(false); }
  };

  const submitReset = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await reset({ data: { password } });
      if (!result.ok) setError(result.error ?? "تعذر تعيين كلمة المرور"); else { toast.success("تم تعيين كلمة مرور رئيسية جديدة"); await refresh(); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "تعذر الاستعادة"); }
    finally { setBusy(false); }
  };

  if (state.isLoading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="size-7 animate-spin text-primary" /></div>;
  if (state.isError) return <Card className="m-5 text-sm text-destructive">تعذر التحقق من حماية لوحة المالك.</Card>;
  if (state.data?.unlocked) return children;

  return <div className="mx-auto flex min-h-screen w-full max-w-md items-center px-5 py-10">
    <Card className="w-full p-6">
      <div className="mb-5 text-center"><span className="mx-auto mb-3 flex size-14 items-center justify-center rounded-3xl bg-primary-soft text-primary"><LockKeyhole className="size-7" /></span><h1 className="text-xl">حماية لوحة المالك</h1><p className="mt-2 text-xs leading-relaxed text-muted-foreground">الحماية مرتبطة بحساب المالك المعتمد، ولا تمنح كلمة المرور وحدها أي صلاحية.</p></div>
      {!state.data?.configured ? <form onSubmit={submitSetup} className="flex flex-col gap-4">
        <PasswordInput label="كلمة المرور الرئيسية" value={password} onChange={setPassword} autoComplete="new-password" />
        <PasswordInput label="كلمة مرور الاستعادة الاحتياطية" value={recovery} onChange={setRecovery} autoComplete="new-password" />
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        <Button disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <ShieldCheck />}تعيين الحماية وفتح اللوحة</Button>
      </form> : state.data.recoveryMode ? <form onSubmit={submitReset} className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">نجحت الاستعادة. عيّن الآن كلمة مرور رئيسية جديدة؛ تبقى كلمة الاستعادة كما هي.</p>
        <PasswordInput label="كلمة المرور الرئيسية الجديدة" value={password} onChange={setPassword} autoComplete="new-password" />
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        <Button disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <KeyRound />}حفظ وفتح اللوحة</Button>
      </form> : <form onSubmit={submitUnlock} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2"><Button type="button" variant={mode === "main" ? "default" : "outline"} onClick={() => { setMode("main"); setError(""); }}>الرئيسية</Button><Button type="button" variant={mode === "recovery" ? "default" : "outline"} onClick={() => { setMode("recovery"); setError(""); }}>استعادة الوصول</Button></div>
        <PasswordInput label={mode === "main" ? "كلمة مرور لوحة المالك" : "كلمة مرور الاستعادة"} value={password} onChange={setPassword} />
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        <Button disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <LockKeyhole />}{mode === "main" ? "فتح لوحة المالك" : "التحقق والاستعادة"}</Button>
      </form>}
    </Card>
  </div>;
}

export function OwnerSecuritySettings() {
  const queryClient = useQueryClient();
  const changeMain = useServerFn(changeOwnerPassword);
  const changeRecovery = useServerFn(changeOwnerRecovery);
  const lock = useServerFn(lockOwnerPanel);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [currentRecovery, setCurrentRecovery] = useState("");
  const [recovery, setRecovery] = useState("");
  const [busy, setBusy] = useState(false);

  const saveMain = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    const result = await changeMain({ data: { currentPassword, password } });
    setBusy(false);
    if (!result.ok) toast.error(result.error); else { toast.success("تم تغيير كلمة المرور الرئيسية"); setCurrentPassword(""); setPassword(""); }
  };
  const saveRecovery = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    const result = await changeRecovery({ data: { currentRecovery, recovery } });
    setBusy(false);
    if (!result.ok) toast.error(result.error); else { toast.success("تم تحديث كلمة الاستعادة"); setCurrentRecovery(""); setRecovery(""); }
  };
  const lockNow = async () => {
    setBusy(true); await lock(); setBusy(false);
    await queryClient.invalidateQueries({ queryKey: ["owner-security-state"] });
  };

  return <div className="flex flex-col gap-5">
    <Card><p className="text-xs leading-relaxed text-muted-foreground">لا تظهر كلمات المرور بعد حفظها، وتُحفظ كتجزئة مشفّرة. جميع عمليات المالك تتطلب حساب المالك والجلسة المفتوحة.</p></Card>
    <form onSubmit={saveMain} className="surface-card flex flex-col gap-3 p-4"><h2 className="text-sm">تغيير كلمة المرور الرئيسية</h2><PasswordInput label="كلمة المرور الحالية" value={currentPassword} onChange={setCurrentPassword} /><PasswordInput label="كلمة المرور الجديدة" value={password} onChange={setPassword} autoComplete="new-password" /><Button disabled={busy}><KeyRound />حفظ كلمة المرور</Button></form>
    <form onSubmit={saveRecovery} className="surface-card flex flex-col gap-3 p-4"><h2 className="text-sm">تحديث كلمة الاستعادة</h2><PasswordInput label="كلمة الاستعادة الحالية" value={currentRecovery} onChange={setCurrentRecovery} /><PasswordInput label="كلمة الاستعادة الجديدة" value={recovery} onChange={setRecovery} autoComplete="new-password" /><Button disabled={busy}><ShieldCheck />حفظ كلمة الاستعادة</Button></form>
    <Button type="button" variant="outline" disabled={busy} onClick={() => void lockNow()}><LockKeyhole />قفل لوحة المالك الآن</Button>
  </div>;
}
