import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, BriefcaseBusiness, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { CitizenshipBadge, IdentityBadge, SelfDeclaredBadge } from "@/components/badges";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requirePageUser();
  const [me, networkCount, jobsCount, pendingConnections] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      include: { profile: true, identity: true, skills: { include: { skill: true } } }
    }),
    prisma.connection.count({ where: { OR: [{ requesterId: user.id }, { recipientId: user.id }], status: "ACCEPTED" } }),
    prisma.job.count({ where: { publishedAt: { not: null }, closedAt: null } }),
    prisma.connection.count({ where: { recipientId: user.id, status: "PENDING" } })
  ]);

  const verified = me?.identity?.status === "VERIFIED";

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-md border border-slate-800 bg-slate-950 p-6 text-white shadow-[0_24px_70px_rgba(15,23,42,0.18)]">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            {me?.image ? (
              <img src={me.image} alt="" className="h-16 w-16 rounded-md object-cover ring-1 ring-white/20" />
            ) : (
              <div className="grid h-16 w-16 place-items-center rounded-md bg-white/10 text-2xl font-bold ring-1 ring-white/20">
                {me?.name?.slice(0, 1) ?? "V"}
              </div>
            )}
            <div>
              <p className="text-xs font-bold uppercase text-teal-200">Professional command center</p>
              <h1 className="mt-1 text-3xl font-bold">Welcome, {me?.name}</h1>
              <p className="mt-2 max-w-2xl text-slate-300">
                {me?.profile?.headline || "Complete your profile to stand out."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <IdentityBadge verified={verified} />
                {verified && <CitizenshipBadge country={me?.identity?.citizenshipCountry} />}
                <SelfDeclaredBadge />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/profile"
              className="focus-ring inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/15"
            >
              <UserRound size={16} aria-hidden />
              Edit profile
            </Link>
            {!verified && (
              <Link
                href="/verify"
                className="focus-ring inline-flex items-center gap-2 rounded-md bg-teal-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-teal-400"
              >
                <ShieldCheck size={16} aria-hidden />
                Verify identity
              </Link>
            )}
          </div>
        </div>
      </section>

      {!verified && (
        <section className="rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-sm">
          <div className="flex gap-3">
            <AlertTriangle size={20} aria-hidden />
            <p className="text-sm font-semibold">
              Your profile is private until identity and citizenship verification succeeds.
            </p>
          </div>
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <Stat icon={<UsersRound size={19} />} label="Connections" value={networkCount} />
        <Stat icon={<BriefcaseBusiness size={19} />} label="Open jobs" value={jobsCount} />
        <Stat icon={<ShieldCheck size={19} />} label="Pending requests" value={pendingConnections} />
      </section>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white/95 p-5 shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-50 text-teal-800 ring-1 ring-teal-100">
        {icon}
      </div>
      <div className="mt-5 text-3xl font-bold text-slate-950">{value}</div>
      <div className="text-sm font-medium text-slate-600">{label}</div>
    </div>
  );
}
