"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { initMotion } from "@/lib/motion";

/**
 * Mounted once in the root layout; re-runs Lenis + GSAP motion setup after
 * every navigation and stamps `html.js` so CSS progressive reveals activate.
 */
export default function MotionRoot() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add("js");
    delete document.documentElement.dataset.spot;
    return initMotion();
  }, [pathname]);

  return null;
}
