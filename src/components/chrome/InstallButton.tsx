"use client";

import type { ReactNode } from "react";

/** Asks InstallPrompt to install (or show iOS steps). Hidden by CSS unless installable. */
export default function InstallButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("ov:install"))}>
      {children}
    </button>
  );
}
