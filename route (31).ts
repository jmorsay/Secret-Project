import Link from "next/link";
import { RegisterForm } from "@/components/forms";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-xl rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-950">Create account</h1>
      <p className="mt-2 text-sm text-slate-600">Profiles become public only after identity and citizenship verification.</p>
      <div className="mt-6">
        <RegisterForm />
      </div>
      <Link href="/verify-email" className="mt-5 inline-block text-sm font-semibold text-teal-800">
        Verify email with token
      </Link>
    </div>
  );
}
