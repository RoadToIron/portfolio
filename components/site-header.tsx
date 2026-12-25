"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNav } from "@/lib/site";

function isActive(pathname: string, href: string) {
  if (href === "/#work") return pathname.startsWith("/work");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Three links fit on a 320px screen, so there is no menu button to open.
 */
export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="no-print border-b border-line bg-navy">
      <div className="mx-auto flex h-16 w-full max-w-site items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" className="heading text-[17px] tracking-[-0.02em] text-ink transition-colors hover:text-teal sm:text-[18px]">
          Mohanad Alfy
        </Link>

        <nav aria-label="Primary">
          <ul className="flex items-center gap-1 sm:gap-3">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    // The lab route ships framer-motion; don't fetch it until asked.
                    prefetch={item.href === "/lab" ? false : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex h-11 items-center px-2 text-[15px] font-medium transition-colors hover:text-teal ${
                      active
                        ? "text-teal after:absolute after:inset-x-2 after:bottom-2 after:h-[2px] after:bg-teal"
                        : "text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
