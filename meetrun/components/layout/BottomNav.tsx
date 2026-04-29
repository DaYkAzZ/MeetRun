"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    href: "/feed",
    label: "Découvrir",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M4 6h16M4 12h10M4 18h7"
          stroke={active ? "#C8F135" : "#555"}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {active && <circle cx="19" cy="17" r="3" fill="#C8F135" />}
      </svg>
    ),
  },
  {
    href: "/sorties",
    label: "Sorties",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect
          x="3"
          y="4"
          width="18"
          height="18"
          rx="3"
          stroke={active ? "#C8F135" : "#555"}
          strokeWidth="2"
        />
        <path
          d="M3 9h18"
          stroke={active ? "#C8F135" : "#555"}
          strokeWidth="2"
        />
        <path
          d="M8 2v4M16 2v4"
          stroke={active ? "#C8F135" : "#555"}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    href: "/profil",
    label: "Profil",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="8"
          r="4"
          stroke={active ? "#C8F135" : "#555"}
          strokeWidth="2"
        />
        <path
          d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
          stroke={active ? "#C8F135" : "#555"}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all"
          >
            {item.icon(active)}
            <span
              className="text-xs font-medium"
              style={{ color: active ? "var(--brand-green)" : "var(--text-muted)" }}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
