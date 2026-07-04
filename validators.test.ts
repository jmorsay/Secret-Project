import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { JobActionButton, JobForm } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const user = await requirePageUser();
  const canPost = [Role.EMPLOYER, Role.RECRUITER, Role.ADMIN].includes(user.role as Role);
  const [jobs, myCompanies, managedJobs] = await Promise.all([
    prisma.job.findMany({
      where: { publishedAt: { not: null }, closedAt: null },
      orderBy: { publishedAt: "desc" },
      include: { company: true, skills: { include: { skill: true } }, applications: true }
    }),
    canPost
      ? prisma.company.findMany({
          where: user.role === Role.ADMIN ? {} : { members: { some: { userId: user.id } } },
          select: { id: true, name: true }
        })
      : Promise.resolve([]),
    canPost
      ? prisma.job.findMany({
          where: user.role === Role.ADMIN ? {} : { company: { members: { some: { userId: user.id } } } },
          include: { company: true, applications: { include: { applicant: { include: { profile: true, identity: true } } } } },
          take: 10,
          orderBy: { createdAt: "desc" }
        })
      : Promise.resolve([])
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Jobs</h1>
        <p className="mt-2 text-sm text-slate-600">Visa sponsorship is employer-declared on job posts.</p>
      </section>

      {canPost && myCompanies.length > 0 && (
        <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-950">Post a job</h2>
          <div className="mt-5">
            <JobForm companyOptions={myCompanies} />
          </div>
        </section>
      )}

      {canPost && (
        <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-950">Applicant tracking</h2>
          <div className="mt-4 space-y-4">
            {managedJobs.map((job) => (
              <div key={job.id} className="border-t border-slate-200 pt-4 first:border-t-0 first:pt-0">
                <h3 className="font-semibold text-slate-950">{job.title}</h3>
                <p className="text-sm text-slate-600">{job.company.name}</p>
                <div className="mt-2 text-sm text-slate-700">{job.applications.length} applicants</div>
                <ul className="mt-2 space-y-1 text-sm text-slate-600">
                  {job.applications.slice(0, 4).map((application) => (
                    <li key={application.id}>
                      {application.applicant.name} · {application.status} · {application.applicant.identity?.citizenshipCountry}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-2">
        {jobs.map((job) => (
          <article key={job.id} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-950">{job.title}</h2>
                <p className="text-sm text-slate-600">{job.company.name} · {job.country || "Global"}</p>
              </div>
              <span className="rounded-md bg-sky-100 px-2 py-1 text-xs font-semibold text-sky-900">
                {job.workplaceType}
              </span>
            </div>
            <p className="mt-4 line-clamp-4 text-sm leading-6 text-slate-700">{job.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {job.skills.map((item) => (
                <span key={item.skillId} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                  {item.skill.name}
                </span>
              ))}
              {job.visaSponsorship && (
                <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">
                  Visa sponsorship declared
                </span>
              )}
            </div>
            <div className="mt-5 flex gap-2">
              <JobActionButton jobId={job.id} action="apply" label="Apply" />
              <JobActionButton jobId={job.id} action="save" label="Save" />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
