import Link from "next/link";
import { LoginForm } from "@/components/forms";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-950">Log in</h1>
      <p className="mt-2 text-sm text-slate-600">Use your email, password, and two-factor code if enabled.</p>
      <div className="mt-6">
        <LoginForm />
      </div>
      <div className="mt-5 flex justify-between text-sm font-semibold text-teal-800">
        <Link href="/register">Create account</Link>
        <Link href="/reset-password">Reset password</Link>
      </div>
    </div>
  );
}
