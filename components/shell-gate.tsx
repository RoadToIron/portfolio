"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Hides the shared site header/footer on routes that render their own chrome.
 * The homepage (/) has a two-column sidebar layout with its own contact section
 * and credit footer, so the global header and footer are skipped there.
 */
export default function ShellGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <>{children}</>;
}
