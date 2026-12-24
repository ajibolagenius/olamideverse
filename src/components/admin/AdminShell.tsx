import { ArrowSquareOut, SignOut } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { AdminMobileNav, AdminSidebarNav } from "@/components/admin/AdminNav";
import { adminLogout } from "@/lib/admin/actions/auth";
import type { AdminUser } from "@/lib/admin/types";
import { OV_ICON_WEIGHT } from "@/lib/icons";

export default function AdminShell({
  admin,
  children,
}: {
  admin: AdminUser;
  children: React.ReactNode;
}) {
  return (
    <div className="ov-site flex h-dvh flex-col overflow-hidden bg-studio-paper text-studio-ink">
      <a href="#admin-main" className="ov-skip-link">
        Skip to content
      </a>
      <header className="z-30 flex shrink-0 items-center justify-between border-b border-studio-ink bg-studio-ink px-4 py-3 text-studio-paper sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="flex items-center font-display text-xl uppercase leading-none">
            OLAMIDE
            <span className="ml-1 bg-studio-spot px-1.5 py-0.5 text-studio-ink">VERSE</span>
            <span className="ml-3 border border-studio-paper/30 px-1.5 py-0.5 font-mono text-[0.65rem] font-bold tracking-widest text-studio-paper/80">
              ADMIN
            </span>
          </Link>
          <span className="hidden font-mono text-[0.7rem] uppercase tracking-[0.12em] text-studio-paper/60 sm:inline">
            {admin.role}
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden font-mono text-xs text-studio-paper/60 sm:inline">{admin.email}</span>
          <Link href="/" className="inline-flex min-h-9 items-center gap-1.5 border px-2.5 font-mono text-[0.7rem] font-bold uppercase tracking-wider transition-colors border-studio-paper/35 hover:border-studio-paper hover:bg-studio-paper hover:text-studio-ink">
            <ArrowSquareOut className="ov-icon" size={12} weight={OV_ICON_WEIGHT} aria-hidden />
            View site
          </Link>
          <form action={adminLogout}>
            <button
              type="submit"
              className="inline-flex min-h-9 items-center gap-1.5 border px-2.5 font-mono text-[0.7rem] font-bold uppercase tracking-wider transition-colors border-studio-spot bg-studio-spot text-studio-ink hover:bg-studio-paper"
            >
              <SignOut className="ov-icon" size={12} weight={OV_ICON_WEIGHT} aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 gap-0 md:gap-6">
        <aside data-lenis-prevent className="hidden min-h-0 w-56 shrink-0 overflow-y-auto overscroll-contain border-r border-studio-ink/20 bg-white/40 p-4 md:block">
          <AdminSidebarNav role={admin.role} />
        </aside>

        <main
          data-lenis-prevent
          id="admin-main"
          tabIndex={-1}
          className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6"
        >
          <AdminMobileNav role={admin.role} />
          {children}
        </main>
      </div>
    </div>
  );
}
