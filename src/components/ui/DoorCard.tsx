import type { Icon } from "@phosphor-icons/react";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { OV_ICON_WEIGHT, renderIcon, renderNavIcon } from "@/lib/icons";

export default function DoorCard({
  href,
  title,
  copy,
  variant = "light",
  icon,
}: {
  href: string;
  title: string;
  copy: string;
  variant?: "light" | "dark";
  icon?: Icon;
}) {
  const dark = variant === "dark";
  return (
    <Link
      href={href}
      className={`ov-paste-up ov-lift group block border p-6 transition-colors ${
        dark
          ? "border-[#F3EFE7]/25 bg-[#161412] text-[#F3EFE7] hover:border-[var(--color-spot)]"
          : "border-[#0E0D0C]/20 bg-white text-[#0E0D0C] hover:border-[#0E0D0C]"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        {icon
          ? renderIcon(icon, {
              className: `ov-icon ${dark ? "text-[var(--color-spot)]" : "text-[var(--color-spot-on-light)]"}`,
              size: 26,
            })
          : renderNavIcon(href, {
              className: `ov-icon ${dark ? "text-[var(--color-spot)]" : "text-[var(--color-spot-on-light)]"}`,
              size: 26,
            })}
        <span
          className={`font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] ${
            dark ? "text-[#F3EFE7]/45" : "text-[#4A423A]"
          }`}
        >
          INDEX
        </span>
      </div>
      <span
        className={`font-display mb-1.5 block text-2xl leading-tight ${
          dark ? "text-[#F3EFE7]" : "text-[#0E0D0C]"
        }`}
      >
        {title}
      </span>
      <span
        className={`block text-sm leading-relaxed ${
          dark ? "text-[#F3EFE7]/70" : "text-[#4A423A]"
        }`}
      >
        {copy}
      </span>
      <span
        className={`ov-icon-inline mt-5 font-mono text-[0.7rem] font-bold tracking-[0.12em] uppercase transition-colors ${
          dark
            ? "text-[var(--color-spot)]"
            : "text-[#0E0D0C] group-hover:text-[var(--color-spot-on-light)]"
        }`}
      >
        Enter
        <ArrowRight className="ov-icon" size={14} weight={OV_ICON_WEIGHT} aria-hidden />
      </span>
    </Link>
  );
}
