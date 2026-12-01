"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  const pathname = usePathname();
  const active =
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex shrink-0 items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-sm font-semibold transition-[transform,box-shadow,background-color,border-color,color] ${
        active
          ? "border-2 border-ink bg-violet-tint shadow-[2.5px_2.5px_0px_#18181b] text-primary"
          : "border-2 border-transparent text-ink/70 hover:border-ink hover:bg-violet-tint hover:text-ink"
      }`}
    >
      <span className="text-base leading-none">{icon}</span> {label}
    </Link>
  );
}
