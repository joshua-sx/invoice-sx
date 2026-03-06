"use client";

import { usePathname } from "next/navigation";
import { BarChart3, FileText, Settings, User, Users } from "lucide-react";
import Link from "next/link";
import { NavRailItem } from "@/components/shell/nav-rail-item";

const NAV_ITEMS = [
  { href: "/invoices", icon: <FileText className="h-5 w-5" />, label: "Invoices" },
  { href: "/clients", icon: <Users className="h-5 w-5" />, label: "Clients" },
  { href: "/analytics", icon: <BarChart3 className="h-5 w-5" />, label: "Analytics" },
];

const BOTTOM_ITEMS = [
  { href: "/profile", icon: <User className="h-5 w-5" />, label: "Profile" },
  { href: "/settings", icon: <Settings className="h-5 w-5" />, label: "Settings" },
];

export function NavRail() {
  const pathname = usePathname();

  return (
    <nav className="hidden h-full w-12 flex-shrink-0 flex-col items-center border-r border-n-border bg-white py-3 sm:flex">
      {/* Logo mark */}
      <Link
        href="/invoices"
        className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-n-text text-[10px] font-bold text-white transition hover:bg-black"
      >
        II
      </Link>

      {/* Main nav */}
      <div className="flex flex-col items-center gap-1">
        {NAV_ITEMS.map((item) => (
          <NavRailItem
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={item.label}
            active={pathname.startsWith(item.href)}
          />
        ))}
      </div>

      <div className="flex-1" />

      {/* Bottom nav */}
      <div className="flex flex-col items-center gap-1">
        {BOTTOM_ITEMS.map((item) => (
          <NavRailItem
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={item.label}
            active={pathname.startsWith(item.href)}
          />
        ))}
      </div>
    </nav>
  );
}
