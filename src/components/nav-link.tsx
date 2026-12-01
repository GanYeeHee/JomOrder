"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: string;
  label: string;
}) {
  const pathname = usePathname();
  const active =
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex shrink-0 items-center gap-2 rounded-[14px] px-3 py-2.5 text-sm font-semibold text-ink transition-all ${
        active
          ? "border-2 border-ink bg-violet-tint shadow-[2.5px_2.5px_0px_#18181b]"
          : "border-2 border-transparent hover:border-ink hover:bg-violet-tint"
      }`}
    >
      <span>{icon}</span> {label}
    </Link>
  );
}
