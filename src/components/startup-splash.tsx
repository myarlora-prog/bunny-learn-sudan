import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useApp } from "@/lib/app-state";
import { cn } from "@/lib/utils";
import lightSplash from "@/assets/nawabig-start-light.jpg.asset.json";
import darkSplash from "@/assets/nawabig-start-dark.jpg.asset.json";

/** One application-launch splash; route navigation keeps the root mounted. */
export function StartupSplash() {
  const { session, hydrated, state } = useApp();
  const dark = state.dark;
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
  return <div aria-label="شاشة بداية نوابغ" className={cn("fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-background transition-opacity duration-300", leaving && "pointer-events-none opacity-0")}>
    <img
      src={(dark ? darkSplash : lightSplash).url}
      alt="نوابغ — تعلم بذكاء وتفوق بجدارة"
      fetchPriority="high"
      className="size-full object-cover"
    />
  </div>;
}
