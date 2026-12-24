"use client";

import {
  CaretDown,
  DownloadSimple,
  Fire,
  GlobeSimple,
  List,
  MagnifyingGlass,
  SignOut,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import { useFan } from "@/lib/fanzone/useFan";
import {
  FANZONE_LINK,
  MORE_GROUPS,
  PRIMARY_NAV,
  isLinkActive,
  isMoreActive,
  type NavGroup,
} from "@/lib/nav";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const LINK =
  "relative flex h-full items-center text-[0.8rem] font-bold tracking-[0.08em] uppercase transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:transition-colors";

function NavItem({ href, label, pathname }: { href: string; label: string; pathname: string }) {
  const active = isLinkActive(pathname, href);
  const tourKey = href.replace(/^\//, "");
  return (
    <Link
      href={href}
      data-tour={tourKey}
      id={`nav-${tourKey}`}
      aria-current={active ? "page" : undefined}
      className={`${LINK} ${
        active ? "text-ink after:bg-danfo" : "text-ink-soft after:bg-transparent hover:text-ink hover:after:bg-ink/15"
      }`}
    >
      {label}
    </Link>
  );
}

function MoreMenuPanel({ pathname, groups, id }: { pathname: string; groups: NavGroup[]; id: string }) {
  return (
    <div
      id={id}
      className="ov-menu-in absolute top-full right-0 z-30 mt-px w-[44rem] max-w-[calc(100vw-2.5rem)] border-2 border-ink bg-paper p-6 shadow-paste"
    >
      <div className="grid grid-cols-3 gap-6">
        {groups.map((group) => (
          <div key={group.id}>
            <p className="mb-3 font-mono text-[0.65rem] tracking-[0.14em] uppercase text-ink-soft">
              {group.label}
            </p>
            <ul className="grid gap-1">
              {group.links.map((link) => {
                const active = isLinkActive(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`block border-l-3 px-3 py-2 transition-colors ${
                        active ? "border-danfo bg-danfo-tint" : "border-transparent hover:border-ink hover:bg-ink/5"
                      }`}
                    >
                      <span className="block text-sm font-bold">{link.label}</span>
                      {link.desc ? (
                        <span className="block text-xs leading-snug text-ink-soft">{link.desc}</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const ROW =
  "flex min-h-12 items-center justify-between border-b border-ink/15 px-1 text-lg font-bold transition-colors";

function DrawerList({
  title,
  links,
  pathname,
  onNavigate,
}: {
  title?: string;
  links: { href: string; label: string }[];
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <div>
      {title ? (
        <p className="mb-1 font-mono text-[0.65rem] tracking-[0.14em] uppercase text-ink-soft">{title}</p>
      ) : null}
      <ul>
        {links.map((link) => {
          const active = isLinkActive(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={`${ROW} ${active ? "text-ink" : "text-ink/85 hover:text-ink"}`}
              >
                {link.label}
                {active ? <span className="size-2 bg-danfo ring-2 ring-ink" aria-hidden /> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Desktop Fan Zone: a quiet text link; signed-in fans get a small account menu. */
function FanZoneMenu({ pathname }: { pathname: string }) {
  const { fan, signOut } = useFan();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const active = isLinkActive(pathname, FANZONE_LINK.href);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      document.getElementById(menuId)?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open, menuId]);

  const label = (
    <>
      <span className="size-2 bg-danfo ring-1 ring-ink" aria-hidden />
      {fan ? `@${fan.handle}` : FANZONE_LINK.label}
    </>
  );

  if (!fan) {
    return (
      <Link
        href={FANZONE_LINK.href}
        aria-current={active ? "page" : undefined}
        className={`${LINK} gap-2 ${active ? "text-ink after:bg-danfo" : "text-ink-soft after:bg-transparent hover:text-ink"}`}
      >
        {label}
      </Link>
    );
  }

  const item =
    "flex items-center gap-2 px-3 py-2 text-sm font-semibold transition-colors hover:bg-ink/5";

  return (
    <div className="relative flex h-full items-center" ref={ref}>
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className={`${LINK} gap-2 ${active || open ? "text-ink after:bg-danfo" : "text-ink-soft after:bg-transparent hover:text-ink"}`}
      >
        {label}
        <CaretDown size={12} weight={OV_ICON_WEIGHT} aria-hidden className={open ? "rotate-180" : ""} />
      </button>
      {open ? (
        <div
          id={menuId}
          className="ov-menu-in absolute top-full right-0 z-30 mt-px min-w-[14rem] border-2 border-ink bg-paper p-2 shadow-paste"
        >
          <p className="mb-1 flex items-center gap-2 border-b border-ink/15 px-3 pt-1 pb-2 text-xs text-ink-soft">
            <Fire className="text-danfo" size={14} weight={fan.currentStreak > 0 ? "fill" : "regular"} aria-hidden />
            <b className="text-ink">{fan.currentStreak}</b> day streak
          </p>
          <Link href="/fanzone" onClick={() => setOpen(false)} className={item}>
            <UsersThree size={15} weight={OV_ICON_WEIGHT} aria-hidden />
            Fan Zone
          </Link>
          <Link
            href={fan.publicProfile ? `/fanzone/fans/${encodeURIComponent(fan.handle)}` : "/fanzone/fans"}
            onClick={() => setOpen(false)}
            className={item}
          >
            <GlobeSimple size={15} weight={OV_ICON_WEIGHT} aria-hidden />
            {fan.publicProfile ? "My public profile" : "Browse fans"}
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
            className={`${item} w-full text-left hover:text-oxide`}
          >
            <SignOut size={15} weight={OV_ICON_WEIGHT} aria-hidden />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** Drawer footer for the Fan Zone: plain link, or streak + account links when signed in. */
function MobileFanZoneAction({ onNavigate }: { onNavigate: () => void }) {
  const { fan, signOut } = useFan();

  if (!fan) {
    return (
      <Link href={FANZONE_LINK.href} onClick={onNavigate} className="ov-btn ov-btn-danfo min-h-12 w-full justify-center text-sm">
        {FANZONE_LINK.label}
      </Link>
    );
  }

  return (
    <div className="grid gap-2">
      <p className="flex items-center gap-2 text-sm text-ink-soft">
        <Fire className="text-danfo" size={16} weight={fan.currentStreak > 0 ? "fill" : "regular"} aria-hidden />
        <b className="text-ink tabular-nums">{fan.currentStreak}</b> day streak · @{fan.handle}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Link href="/fanzone" onClick={onNavigate} className="ov-btn ov-btn-danfo min-h-12 justify-center text-sm">
          Fan Zone
        </Link>
        <Link
          href={fan.publicProfile ? `/fanzone/fans/${encodeURIComponent(fan.handle)}` : "/fanzone/fans"}
          onClick={onNavigate}
          className="ov-btn ov-btn-ghost min-h-12 justify-center text-sm"
        >
          {fan.publicProfile ? "My profile" : "Browse fans"}
        </Link>
      </div>
      <button
        type="button"
        onClick={() => {
          onNavigate();
          void signOut();
        }}
        className="min-h-11 text-xs font-bold tracking-[0.08em] uppercase text-ink-soft hover:text-oxide"
      >
        Sign out
      </button>
    </div>
  );
}

export default function SiteHeader({ showFanZone = false }: { showFanZone?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragY, setDragY] = useState(0);
  const dragStartY = useRef(0);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const moreMenuId = useId();
  const drawerTitleId = useId();

  function onDragStart(e: PointerEvent<HTMLDivElement>) {
    dragStartY.current = e.clientY;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onDragMove(e: PointerEvent<HTMLDivElement>) {
    if (dragging) setDragY(Math.max(0, e.clientY - dragStartY.current));
  }
  function onDragEnd() {
    if (!dragging) return;
    setDragging(false);
    setDragY(0);
    if (dragY > 80) setMenuOpen(false);
  }

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
    setMoreOpen(false);
    setTucked(false);
  }

  // Scrolled state for the shadow; on phones the header tucks away while
  // scrolling down and comes back on any scroll up.
  useEffect(() => {
    // Anchor moves only once the threshold is crossed, so slow scrolls accumulate.
    let anchor = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      if (y < 80) {
        setTucked(false);
        anchor = y;
      } else if (Math.abs(y - anchor) > 6) {
        setTucked(y > anchor);
        anchor = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onSlashKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      e.preventDefault();
      router.push("/search");
    };
    document.addEventListener("keydown", onSlashKey);
    return () => document.removeEventListener("keydown", onSlashKey);
  }, [router]);

  useEffect(() => {
    if (!moreOpen) return;
    requestAnimationFrame(() => {
      document.getElementById(moreMenuId)?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        moreBtnRef.current?.focus();
      }
    };
    const onPointer = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [moreOpen, moreMenuId]);

  useEffect(() => {
    if (!menuOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const menuToggle = menuBtnRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (e.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    requestAnimationFrame(() => {
      drawerRef.current?.querySelector<HTMLElement>("[data-drawer-close]")?.focus();
    });
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      (previouslyFocused ?? menuToggle)?.focus?.();
    };
  }, [menuOpen]);

  const moreActive = isMoreActive(pathname);
  const eraAccent = /^\/eras\/[^/]+/.test(pathname)
    ? "color-mix(in srgb, var(--ov-era-accent, var(--color-danfo)) 14%, var(--color-paper))"
    : undefined;
  const closeMenu = () => setMenuOpen(false);
  const iconBtn =
    "grid size-11 shrink-0 place-items-center text-ink transition-colors hover:bg-ink/5 active:scale-95 lg:hidden";

  return (
    <header
      className={`sticky top-0 z-40 border-b-2 border-ink bg-paper transition-[transform,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
        scrolled ? "shadow-[0_2px_0_0_rgba(24,20,16,0.08)]" : ""
      } ${tucked && !menuOpen ? "max-lg:-translate-y-full max-lg:focus-within:translate-y-0" : ""}`}
      style={eraAccent ? { backgroundColor: eraAccent } : undefined}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-8 lg:h-16">
        <Link
          href="/"
          data-tour="brand"
          id="nav-brand"
          className="font-display flex items-baseline gap-1 text-[1.4rem] leading-none text-ink lg:text-[1.6rem]"
        >
          Olamide
          <span className="border-2 border-ink bg-danfo px-1.5 py-0.5 text-ink">Verse</span>
        </Link>

        <nav className="hidden h-full items-stretch gap-7 lg:flex" aria-label="Main">
          {PRIMARY_NAV.map((item) => (
            <NavItem key={item.href} {...item} pathname={pathname} />
          ))}
          <div className="relative flex h-full" ref={moreRef}>
            <button
              ref={moreBtnRef}
              type="button"
              data-tour="more"
              id="nav-more"
              aria-expanded={moreOpen}
              aria-haspopup="true"
              aria-controls={moreMenuId}
              onClick={() => setMoreOpen((o) => !o)}
              className={`${LINK} gap-1.5 ${
                moreOpen || moreActive ? "text-ink after:bg-danfo" : "text-ink-soft after:bg-transparent hover:text-ink"
              }`}
            >
              More
              <CaretDown
                size={12}
                weight="bold"
                aria-hidden
                className={`transition-transform motion-reduce:transition-none ${moreOpen ? "rotate-180" : ""}`}
              />
            </button>
            {moreOpen ? <MoreMenuPanel pathname={pathname} groups={MORE_GROUPS} id={moreMenuId} /> : null}
          </div>
        </nav>

        <div className="ml-auto flex h-full items-center gap-5">
          {showFanZone ? (
            <div className="hidden h-full lg:flex">
              <FanZoneMenu pathname={pathname} />
            </div>
          ) : null}

          <Link
            href="/search"
            data-tour="search"
            id="nav-search"
            aria-label="Search the archive (press /)"
            className="hidden h-10 w-60 items-center gap-2.5 border-2 border-ink bg-white/70 px-3 text-sm text-ink-soft transition-colors hover:bg-white hover:text-ink md:flex"
          >
            <MagnifyingGlass size={16} weight={OV_ICON_WEIGHT} aria-hidden />
            <span className="flex-1">Search the archive</span>
            <kbd className="border border-ink/40 px-1.5 font-mono text-[0.7rem] leading-5 text-ink">/</kbd>
          </Link>

          <div className="flex items-center gap-1">
            <Link href="/search" aria-label="Search" className={`${iconBtn} md:hidden`}>
              <MagnifyingGlass size={22} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className={iconBtn}
            >
              {menuOpen ? <X size={24} weight={OV_ICON_WEIGHT} aria-hidden /> : <List size={24} weight={OV_ICON_WEIGHT} aria-hidden />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen ? (
        <>
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={closeMenu}
            className="ov-backdrop-in fixed inset-0 z-50 bg-ink/50 lg:hidden"
          />
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby={drawerTitleId}
            className="ov-sheet-in fixed inset-x-0 bottom-0 z-[51] flex max-h-[88vh] flex-col border-t-2 border-ink bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
            style={dragging ? { transform: `translateY(${dragY}px)`, transition: "none" } : undefined}
          >
            <div
              onPointerDown={onDragStart}
              onPointerMove={onDragMove}
              onPointerUp={onDragEnd}
              onPointerCancel={onDragEnd}
              className="shrink-0 touch-none"
            >
              <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-ink/25" aria-hidden />
              <div className="flex items-center justify-between px-5 pt-2 pb-3">
                <p id={drawerTitleId} className="font-mono text-[0.7rem] tracking-[0.14em] uppercase text-ink-soft">
                  Menu
                </p>
                <button
                  type="button"
                  data-drawer-close
                  onClick={closeMenu}
                  aria-label="Close menu"
                  className="grid size-11 place-items-center hover:bg-ink/5"
                >
                  <X size={20} weight={OV_ICON_WEIGHT} aria-hidden />
                </button>
              </div>
            </div>
            <div data-lenis-prevent className="flex-1 overflow-y-auto px-5 pb-6">
              <Link
                href="/search"
                onClick={closeMenu}
                className="mb-5 flex min-h-12 items-center gap-3 border-2 border-ink bg-white/70 px-4 text-ink-soft"
              >
                <MagnifyingGlass size={18} weight={OV_ICON_WEIGHT} aria-hidden />
                Search the archive
              </Link>
              <div className="grid gap-6">
                <DrawerList links={PRIMARY_NAV} pathname={pathname} onNavigate={closeMenu} />
                {MORE_GROUPS.map((g) => (
                  <DrawerList key={g.id} title={g.label} links={g.links} pathname={pathname} onNavigate={closeMenu} />
                ))}
              </div>
              <div className="mt-8 grid gap-3">
                {showFanZone ? <MobileFanZoneAction onNavigate={closeMenu} /> : null}
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    window.dispatchEvent(new Event("ov:install"));
                  }}
                  className="ov-install-btn ov-btn ov-btn-ghost min-h-12 w-full justify-center gap-2 text-sm"
                >
                  <DownloadSimple size={16} weight={OV_ICON_WEIGHT} aria-hidden />
                  Install the app
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}
