import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BriefcaseBusiness, Search, ShieldCheck, UsersRound } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CitizenshipBadge, IdentityBadge, SelfDeclaredBadge } from "@/components/badges";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  const [publicProfiles, openJobs, verifiedCompanies, samplePeople] = await Promise.all([
    prisma.profile.count({ where: { publicAt: { not: null } } }),
    prisma.job.count({ where: { publishedAt: { not: null }, closedAt: null } }),
    prisma.company.count({ where: { verificationStatus: "VERIFIED" } }),
    prisma.user.findMany({
      where: { profile: { publicAt: { not: null } }, identity: { status: "VERIFIED" } },
      take: 3,
      include: { profile: true, identity: true, skills: { include: { skill: true } } },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return (
    <div className="space-y-8">
      <section className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="py-6 sm:py-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-teal-200 bg-white/80 px-3 py-2 text-sm font-semibold text-teal-900 shadow-sm">
            <ShieldCheck size={16} aria-hidden />
            Identity-first professional networking
          </div>
          <h1 className="max-w-3xl text-5xl font-bold tracking-normal text-slate-950 sm:text-6xl">
            Verified Network
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Build trusted professional profiles, verify citizenship through government ID, and keep visa or work
            authorization claims clearly labeled as self-declared.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={session ? "/dashboard" : "/register"}
              className="focus-ring inline-flex items-center gap-2 rounded-md bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              {session ? "Open dashboard" : "Create verified profile"}
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link
              href="/search"
              className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm hover:border-slate-400 hover:bg-slate-50"
            >
              <Search size={16} aria-hidden />
              Search verified talent
            </Link>
          </div>
          <div className="mt-9 grid max-w-3xl gap-3 sm:grid-cols-3">
            <Stat icon={<UsersRound size={18} />} label="Public profiles" value={publicProfiles} />
            <Stat icon={<BriefcaseBusiness size={18} />} label="Open jobs" value={openJobs} />
            <Stat icon={<ShieldCheck size={18} />} label="Verified employers" value={verifiedCompanies} />
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-white/95 p-5 shadow-[0_24px_70px_rgba(15,23,42,0.14)]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold uppercase text-teal-700">Live talent graph</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">Verified professionals</h2>
            </div>
            <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              Public only
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {samplePeople.length > 0 ? (
              samplePeople.map((person) => (
                <article key={person.id} className="py-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={person.image || "https://i.pravatar.cc/96"}
                      alt=""
                      className="h-14 w-14 rounded-md object-cover ring-1 ring-slate-200"
                    />
                    <div className="min-w-0">
                      <h2 className="font-semibold text-slate-950">{person.name}</h2>
                      <p className="text-sm text-slate-600">{person.profile?.headline}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <IdentityBadge verified={person.identity?.status === "VERIFIED"} />
                        <CitizenshipBadge country={person.identity?.citizenshipCountry} />
                        <SelfDeclaredBadge />
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="py-8 text-sm font-medium text-slate-600">
                Seeded demo members appear here after the database is initialized.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white/90 p-4 shadow-sm">
      <div className="flex items-center gap-2 text-teal-800">{icon}</div>
      <div className="mt-3 text-2xl font-bold text-slate-950">{value}</div>
      <div className="text-sm font-medium text-slate-600">{label}</div>
    </div>
  );
}
