"use client";

import { useState, type ReactNode } from "react";
import {
  FloatingPortal,
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
  type Placement,
} from "@floating-ui/react";

export interface FloatingCalloutProps {
  /** Accessible trigger content rendered inside a native button. */
  trigger: ReactNode;
  /** Descriptive aria-label when trigger text is terse. */
  triggerLabel?: string;
  /** Short monospace category kicker shown inside the callout card. */
  kicker?: string;
  /** Main heading shown inside the callout card. */
  title: string;
  /** Body text explaining the archival fact, diacritic, or schematic part. */
  body: ReactNode;
  /** Optional className for the native trigger button. */
  triggerClassName?: string;
  /** Preferred Floating UI placement. */
  placement?: Placement;
  /** Color theme for the popover panel. */
  theme?: "carbon" | "stone";
}

/**
 * Accessible schematic & archive callout built on `@floating-ui/react`.
 * Uses callback-state element refs (`elements`) for full React 19
 * compiler/ESLint compatibility with hover, focus, click, and Escape dismiss.
 */
export default function FloatingCallout({
  trigger,
  triggerLabel,
  kicker,
  title,
  body,
  triggerClassName = "",
  placement = "top",
  theme = "carbon",
}: FloatingCalloutProps) {
  const [open, setOpen] = useState(false);
  const [referenceEl, setReferenceEl] = useState<HTMLButtonElement | null>(null);
  const [floatingEl, setFloatingEl] = useState<HTMLDivElement | null>(null);

  const { floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    elements: {
      reference: referenceEl,
      floating: floatingEl,
    },
    whileElementsMounted: autoUpdate,
    middleware: [offset(10), flip({ padding: 12 }), shift({ padding: 12 })],
  });

  const hover = useHover(context, { move: false, delay: { open: 100, close: 120 } });
  const focus = useFocus(context);
  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "dialog" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    click,
    dismiss,
    role,
  ]);

  return (
    <>
      <button
        ref={setReferenceEl}
        type="button"
        aria-label={triggerLabel}
        aria-expanded={open}
        className={triggerClassName}
        {...getReferenceProps()}
      >
        {trigger}
      </button>

      {open ? (
        <FloatingPortal>
          <div
            ref={setFloatingEl}
            style={floatingStyles}
            className={`z-50 w-[min(19rem,calc(100vw-2rem))] border p-3.5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.35)] ${
              theme === "carbon"
                ? "border-[#F3EFE7]/30 bg-[#0E0D0C] text-[#F3EFE7]"
                : "border-[#0E0D0C] bg-[#F3EFE7] text-[#0E0D0C]"
            }`}
            {...getFloatingProps()}
          >
            {kicker ? (
              <p
                className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em]"
                style={{
                  color:
                    theme === "carbon"
                      ? "var(--color-spot, #E8A800)"
                      : "var(--color-spot-on-light, #9A6D00)",
                }}
              >
                {kicker}
              </p>
            ) : null}
            <p className="mt-1 font-display text-lg uppercase leading-tight">
              {title}
            </p>
            <div
              className={`mt-1.5 text-xs leading-relaxed ${
                theme === "carbon" ? "text-[#F3EFE7]/80" : "text-[#4A423A]"
              }`}
            >
              {body}
            </div>
          </div>
        </FloatingPortal>
      ) : null}
    </>
  );
}
