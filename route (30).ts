import { PasswordResetConfirmForm, PasswordResetRequestForm } from "@/components/forms";

export default function ResetPasswordPage() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Request reset</h1>
        <div className="mt-6">
          <PasswordResetRequestForm />
        </div>
      </section>
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-950">Confirm reset</h2>
        <div className="mt-6">
          <PasswordResetConfirmForm />
        </div>
      </section>
    </div>
  );
}
