"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function NavRailItem({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex h-10 w-10 items-center justify-center rounded-lg transition",
        active ? "bg-n-hover text-n-blue" : "text-n-secondary hover:bg-n-hover hover:text-n-text"
      )}
      title={label}
    >
      {icon}
      <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-md bg-n-text px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100 sm:block">
        {label}
      </span>
    </Link>
  );
}
