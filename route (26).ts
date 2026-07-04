import { EmailVerifyForm } from "@/components/forms";

export default function VerifyEmailPage() {
  return (
    <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-950">Verify email</h1>
      <p className="mt-2 text-sm text-slate-600">Paste the verification token sent by the app.</p>
      <div className="mt-6">
        <EmailVerifyForm />
      </div>
    </div>
  );
}
