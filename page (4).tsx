import Link from "next/link";
import type { ReactNode } from "react";
import { BriefcaseBusiness, Building2, MessagesSquare, Search, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { auth } from "@/auth";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: ShieldCheck },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/feed", label: "Feed", icon: UsersRound },
  { href: "/network", label: "Network", icon: UsersRound },
  { href: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/messages", label: "Messages", icon: MessagesSquare },
  { href: "/search", label: "Search", icon: Search },
  { href: "/security", label: "Security", icon: ShieldCheck }
];

export async function AppShell({ children }: { children: ReactNode }) {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-screen text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 shadow-[0_1px_24px_rgba(15,23,42,0.06)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5">
          <Link href="/" className="focus-ring flex items-center gap-3 rounded-md font-semibold text-slate-950">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-slate-950 text-white shadow-sm ring-1 ring-slate-900/10">
              <ShieldCheck size={19} aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block">Verified Network</span>
              <span className="hidden text-xs font-medium text-slate-500 sm:block">Trust-first hiring</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 rounded-md border border-slate-200 bg-slate-50/90 p-1 shadow-inner md:flex">
            {session &&
              navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="focus-ring inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-white hover:text-slate-950 hover:shadow-sm"
                  >
                    <Icon size={16} aria-hidden />
                    {item.label}
                  </Link>
                );
              })}
            {isAdmin && (
              <Link
                href="/admin"
                className="focus-ring rounded-md bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-200"
              >
                Admin
              </Link>
            )}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            {session ? (
              <>
                <span className="hidden text-sm text-slate-600 sm:inline">{session.user.email}</span>
                <Link
                  href="/api/auth/signout"
                  className="focus-ring rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:border-slate-400 hover:bg-slate-50"
                >
                  Sign out
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="focus-ring rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-white hover:text-slate-950"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="focus-ring rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
        {session && (
          <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 bg-white/80 px-3 py-2 md:hidden">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="focus-ring shrink-0 rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}
