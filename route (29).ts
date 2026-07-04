import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { CitizenshipBadge, IdentityBadge, SelfDeclaredBadge } from "@/components/badges";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePageUser();
  const params = await searchParams;
  const q = String(params.q ?? "");
  const country = String(params.country ?? "");
  const citizenship = String(params.citizenship ?? "");

  const [users, jobs, companies] = q || country || citizenship
    ? await Promise.all([
        prisma.user.findMany({
          where: {
            profile: {
              publicAt: { not: null },
              country: country ? { equals: country, mode: "insensitive" } : undefined
            },
            identity: {
              status: "VERIFIED",
              citizenshipCountry: citizenship ? { equals: citizenship, mode: "insensitive" } : undefined
            },
            OR: q
              ? [
                  { name: { contains: q, mode: "insensitive" } },
                  { profile: { headline: { contains: q, mode: "insensitive" } } }
                ]
              : undefined
          },
          include: { profile: true, identity: true, skills: { include: { skill: true } } },
          take: 20
        }),
        prisma.job.findMany({
          where: {
            publishedAt: { not: null },
            country: country ? { equals: country, mode: "insensitive" } : undefined,
            OR: q ? [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] : undefined
          },
          include: { company: true },
          take: 20
        }),
        prisma.company.findMany({
          where: q ? { name: { contains: q, mode: "insensitive" } } : {},
          take: 20
        })
      ])
    : [[], [], []];

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Search</h1>
        <form className="mt-5 grid gap-3 md:grid-cols-4">
          <input name="q" defaultValue={q} placeholder="Name, role, job, company" className="rounded-md border border-slate-300 bg-white px-3 py-2" />
          <input name="country" defaultValue={country} placeholder="Country" className="rounded-md border border-slate-300 bg-white px-3 py-2" />
          <input name="citizenship" defaultValue={citizenship} placeholder="Citizenship" className="rounded-md border border-slate-300 bg-white px-3 py-2" />
          <button className="focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            <Search size={16} aria-hidden />
            Search
          </button>
        </form>
      </section>
      <section className="grid gap-4 lg:grid-cols-3">
        <ResultColumn title="People">
          {users.map((person) => (
            <div key={person.id} className="border-t border-slate-200 py-3 first:border-t-0">
              <h2 className="font-semibold text-slate-950">{person.name}</h2>
              <p className="text-sm text-slate-600">{person.profile?.headline}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <IdentityBadge verified />
                <CitizenshipBadge country={person.identity?.citizenshipCountry} />
                <SelfDeclaredBadge />
              </div>
            </div>
          ))}
        </ResultColumn>
        <ResultColumn title="Jobs">
          {jobs.map((job) => (
            <div key={job.id} className="border-t border-slate-200 py-3 first:border-t-0">
              <h2 className="font-semibold text-slate-950">{job.title}</h2>
              <p className="text-sm text-slate-600">{job.company.name} · {job.country || "Global"}</p>
            </div>
          ))}
        </ResultColumn>
        <ResultColumn title="Companies">
          {companies.map((company) => (
            <div key={company.id} className="border-t border-slate-200 py-3 first:border-t-0">
              <h2 className="font-semibold text-slate-950">{company.name}</h2>
              <p className="text-sm text-slate-600">{company.verificationStatus}</p>
            </div>
          ))}
        </ResultColumn>
      </section>
    </div>
  );
}

function ResultColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-slate-950">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}
