"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { BarChart3, FileText, Settings, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/invoices", icon: <FileText className="h-5 w-5" />, label: "Invoices" },
  { href: "/clients", icon: <Users className="h-5 w-5" />, label: "Clients" },
  { href: "/analytics", icon: <BarChart3 className="h-5 w-5" />, label: "Analytics" },
  { href: "/profile", icon: <User className="h-5 w-5" />, label: "Profile" },
  { href: "/settings", icon: <Settings className="h-5 w-5" />, label: "Settings" },
];

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t border-n-border bg-white pb-safe sm:hidden">
      {TABS.map((tab) => {
        const active = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-2 text-[10px] transition",
              active ? "text-n-blue" : "text-n-secondary"
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
