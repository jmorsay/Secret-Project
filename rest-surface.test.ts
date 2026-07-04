import { Role } from "@prisma/client";
import { ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { CompanyForm } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function CompaniesPage() {
  const user = await requirePageUser();
  const canCreate = [Role.EMPLOYER, Role.RECRUITER, Role.ADMIN].includes(user.role as Role);
  const companies = await prisma.company.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { jobs: { where: { publishedAt: { not: null } }, take: 3 }, members: true }
  });

  return (
    <div className="space-y-6">
      {canCreate && (
        <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-950">Create company page</h1>
          <div className="mt-5">
            <CompanyForm />
          </div>
        </section>
      )}
      <section className="grid gap-4 md:grid-cols-2">
        {companies.map((company) => (
          <article key={company.id} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-950">{company.name}</h2>
                <p className="text-sm text-slate-600">{company.headquartersCountry || "Global"}</p>
              </div>
              <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${
                company.verificationStatus === "VERIFIED" ? "bg-teal-100 text-teal-900" : "bg-slate-100 text-slate-700"
              }`}>
                <ShieldCheck size={14} aria-hidden />
                {company.verificationStatus === "VERIFIED" ? "Verified employer" : company.verificationStatus}
              </span>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-700">{company.description}</p>
            <div className="mt-4 text-sm font-semibold text-slate-700">{company.jobs.length} open jobs</div>
          </article>
        ))}
      </section>
    </div>
  );
}
