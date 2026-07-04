import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { VerificationForm } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function VerifyPage() {
  const user = await requirePageUser();
  const verification = await prisma.identityVerification.findUnique({ where: { userId: user.id } });

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Identity verification</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Upload a government-issued ID to verify identity and citizenship. The file is processed in memory and deleted
          after the verification provider confirms the result.
        </p>
        <dl className="mt-6 space-y-3 text-sm">
          <div>
            <dt className="font-semibold text-slate-700">Status</dt>
            <dd className="text-slate-950">{verification?.status ?? "Not started"}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-700">Citizenship</dt>
            <dd className="text-slate-950">{verification?.citizenshipCountry ?? "Not verified"}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-700">Document deletion</dt>
            <dd className="text-slate-950">
              {verification?.documentDeletedAt ? verification.documentDeletedAt.toLocaleString() : "No retained document"}
            </dd>
          </div>
        </dl>
      </section>
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <VerificationForm />
      </section>
    </div>
  );
}
