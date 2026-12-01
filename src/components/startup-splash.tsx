import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { Saqro } from "@/components/saqro";
import { useApp } from "@/lib/app-state";
import { cn } from "@/lib/utils";

/** One application-launch splash; route navigation keeps the root mounted. */
export function StartupSplash() {
  const { session, hydrated } = useApp();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setMinimumElapsed(true), 2300);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!minimumElapsed || !hydrated) return;
    if (pathname === "/") void navigate({ to: session ? "/curriculum" : "/auth", replace: true });
    setLeaving(true);
    const timer = window.setTimeout(() => setVisible(false), 320);
    return () => window.clearTimeout(timer);
  }, [minimumElapsed, hydrated, pathname, session, navigate]);

  if (!visible) return null;
  return <div aria-label="شاشة بداية نوابغ" className={cn("fixed inset-0 z-[100] flex items-center justify-center bg-background transition-opacity duration-300", leaving && "pointer-events-none opacity-0")}>
    <div className="startup-splash-logo flex flex-col items-center text-center">
      <Saqro size={168} priority />
      <h1 className="mt-5 text-3xl font-extrabold">نوابغ</h1>
    </div>
  </div>;
}
