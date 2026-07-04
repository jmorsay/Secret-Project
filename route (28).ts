import { requirePageUser } from "@/lib/page-auth";
import { TwoFactorSetup } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function SecurityPage() {
  await requirePageUser();
  return (
    <div className="mx-auto max-w-2xl rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-950">Security</h1>
      <p className="mt-2 text-sm text-slate-600">Add a time-based one-time password to protect your account.</p>
      <div className="mt-6">
        <TwoFactorSetup />
      </div>
    </div>
  );
}
