"use client";

import { Printer } from "lucide-react";

export default function PrintButton({ label = "Print this page" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-teal-outline">
      <Printer className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
