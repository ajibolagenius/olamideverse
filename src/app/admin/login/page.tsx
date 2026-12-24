import { redirect } from "next/navigation";
import { adminLogin } from "@/lib/admin/actions/auth";
import { getAdminSession } from "@/lib/admin/auth";

const ERRORS: Record<string, string> = {
  missing: "Email and password are required.",
  invalid: "Invalid email or password.",
  unauthorized: "This account is not an admin.",
  ratelimited: "Too many sign-in attempts — wait a moment and try again.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-studio-ink px-4">
      <div className="w-full max-w-md border border-studio-paper/25 border-t-4 border-t-studio-spot bg-studio-paper p-8">
        <p className="font-mono text-[0.7rem] font-bold uppercase tracking-[0.14em] text-studio-muted">
          OlamideVerse
        </p>
        <h1 className="mt-2 font-display text-4xl uppercase">Admin</h1>
        <p className="mt-2 text-sm text-studio-muted">
          Sign in with your staff account. Fan Zone handle sessions are
          cleared on login.
        </p>

        {error ? (
          <p className="mt-4 border-l-4 border-studio-red bg-white px-3 py-2 text-sm text-studio-ink">
            {ERRORS[error] ?? error}
          </p>
        ) : null}

        <form action={adminLogin} className="mt-6 space-y-4">
          <label className="block space-y-1">
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.1em] text-studio-muted">
              Email
            </span>
            <input
              name="email"
              type="email"
              required
              autoComplete="username"
              className="w-full border border-studio-ink bg-white px-3 py-2 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.1em] text-studio-muted">
              Password
            </span>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full border border-studio-ink bg-white px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            className="min-h-11 w-full border border-studio-ink bg-studio-spot px-3 py-3 font-mono text-sm font-bold uppercase tracking-wide text-studio-ink"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
