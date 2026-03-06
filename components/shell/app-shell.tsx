"use client";

import type { ReactNode } from "react";
import { NavRail } from "@/components/shell/nav-rail";
import { MobileTabBar } from "@/components/shell/mobile-tab-bar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen print:block">
      <NavRail />
      <div className="flex flex-1 flex-col overflow-hidden pb-14 sm:pb-0">
        {children}
      </div>
      <MobileTabBar />
    </div>
  );
}
