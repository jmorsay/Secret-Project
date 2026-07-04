"use client";

import { FormEvent, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  BriefcaseBusiness,
  Building2,
  Check,
  KeyRound,
  MessageSquarePlus,
  Plus,
  Send,
  ShieldCheck,
  ShieldX,
  X,
  UserPlus
} from "lucide-react";
import { apiFetch } from "@/components/client-api";

type Status = { ok?: string; error?: string };
type BubbleOption = {
  value: string;
  label: string;
};

const countries = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brazil",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Congo",
  "Costa Rica",
  "Cote d'Ivoire",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czechia",
  "Democratic Republic of the Congo",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "France",
  "Gabon",
  "Gambia",
  "Georgia",
  "Germany",
  "Ghana",
  "Greece",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kosovo",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Mexico",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Korea",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Palestine",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Korea",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Sweden",
  "Switzerland",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe"
];

const citizenshipOptions: BubbleOption[] = ["Stateless", ...countries].map((country) => ({
  value: country,
  label: country
}));

const workAuthorizationKinds = [
  "permanent resident in",
  "self-declared work authorization",
  "seeking sponsorship in"
] as const;

type WorkAuthorizationKind = (typeof workAuthorizationKinds)[number];

function formatWorkAuthorization(kind: WorkAuthorizationKind, country: string) {
  if (kind === "self-declared work authorization") {
    return `self-declared work authorization: ${country}`;
  }
  return `${kind} ${country}`;
}

function formJson(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form).entries());
}

function splitSelections(value?: string) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function RegisterForm() {
  const [status, setStatus] = useState<Status>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({});
    try {
      await apiFetch("/api/register", {
        method: "POST",
        body: JSON.stringify(formJson(event.currentTarget))
      });
      setStatus({ ok: "Account created. Check the dev email log for your verification token." });
      event.currentTarget.reset();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Registration failed" });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Full name" name="name" autoComplete="name" required />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="new-password" required />
      <label className="block text-sm font-semibold text-slate-700">
        Account type
        <select name="role" className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2">
          <option value="PROFESSIONAL">Professional</option>
          <option value="RECRUITER">Recruiter</option>
          <option value="EMPLOYER">Employer</option>
        </select>
      </label>
      <Submit icon={<UserPlus size={16} aria-hidden />} label="Create account" />
      <StatusMessage status={status} />
    </form>
  );
}

export function LoginForm() {
  const [status, setStatus] = useState<Status>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({});
    const data = formJson(event.currentTarget);
    const result = await signIn("credentials", {
      email: String(data.email),
      password: String(data.password),
      otp: String(data.otp || ""),
      redirect: false
    });
    if (result?.error) {
      setStatus({ error: "Login failed. Check your password and two-factor code." });
      return;
    }
    window.location.href = "/dashboard";
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <Field label="Two-factor code" name="otp" inputMode="numeric" placeholder="Optional unless enabled" />
      <Submit icon={<KeyRound size={16} aria-hidden />} label="Log in" />
      <StatusMessage status={status} />
    </form>
  );
}

export function EmailVerifyForm() {
  return <TokenForm endpoint="/api/auth/email/verify" button="Verify email" fields={["email", "token"]} />;
}

export function PasswordResetRequestForm() {
  return <TokenForm endpoint="/api/auth/password-reset/request" button="Send reset token" fields={["email"]} />;
}

export function PasswordResetConfirmForm() {
  return (
    <TokenForm
      endpoint="/api/auth/password-reset/confirm"
      button="Reset password"
      fields={["email", "token", "password"]}
    />
  );
}

function TokenForm({ endpoint, button, fields }: { endpoint: string; button: string; fields: string[] }) {
  const [status, setStatus] = useState<Status>({});
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch(endpoint, { method: "POST", body: JSON.stringify(formJson(event.currentTarget)) });
      setStatus({ ok: "Done." });
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Request failed" });
    }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {fields.includes("email") && <Field label="Email" name="email" type="email" required />}
      {fields.includes("token") && <Field label="Token" name="token" required />}
      {fields.includes("password") && <Field label="New password" name="password" type="password" required />}
      <Submit icon={<Check size={16} aria-hidden />} label={button} />
      <StatusMessage status={status} />
    </form>
  );
}

export function VerificationForm() {
  const [status, setStatus] = useState<Status>({});
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch("/api/verification/identity", {
        method: "POST",
        body: new FormData(event.currentTarget)
      });
      setStatus({ ok: "Identity verification completed. Uploaded ID was deleted after processing." });
      event.currentTarget.reset();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Verification failed" });
    }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Citizenship country" name="citizenshipCountry" required />
      <label className="block text-sm font-semibold text-slate-700">
        Government-issued ID
        <input
          name="document"
          type="file"
          accept="image/png,image/jpeg,application/pdf"
          required
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
        />
      </label>
      <Submit icon={<ShieldCheck size={16} aria-hidden />} label="Verify identity" />
      <StatusMessage status={status} />
    </form>
  );
}

export function ProfileForm({ defaultValues }: { defaultValues?: Record<string, string> }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({});
  const [isSaving, setIsSaving] = useState(false);
  const [citizenshipDeclarations, setCitizenshipDeclarations] = useState(() =>
    splitSelections(defaultValues?.citizenshipDeclarations)
  );
  const [workAuthorizations, setWorkAuthorizations] = useState(() =>
    splitSelections(defaultValues?.workAuthorization)
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({});
    setIsSaving(true);
    const data = formJson(event.currentTarget);
    const payload = {
      name: String(data.name || ""),
      headline: String(data.headline || ""),
      bio: String(data.bio || ""),
      country: String(data.country || ""),
      city: String(data.city || ""),
      profilePhotoUrl: String(data.profilePhotoUrl || ""),
      citizenshipDeclarations,
      workAuthorizations,
      workAuthorization: workAuthorizations.join(", "),
      skills: String(data.skills || "")
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      education: [],
      experience: []
    };
    try {
      await apiFetch("/api/profile", { method: "PUT", body: JSON.stringify(payload) });
      setStatus({ ok: "Profile saved." });
      router.refresh();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Profile update failed" });
    } finally {
      setIsSaving(false);
    }
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
      <Field label="Name" name="name" defaultValue={defaultValues?.name} />
      <Field label="Headline" name="headline" defaultValue={defaultValues?.headline} />
      <Field label="Country" name="country" defaultValue={defaultValues?.country} />
      <Field label="City" name="city" defaultValue={defaultValues?.city} />
      <Field label="Profile photo URL" name="profilePhotoUrl" defaultValue={defaultValues?.profilePhotoUrl} />
      <Field label="Skills" name="skills" placeholder="TypeScript, Hiring, Compliance" defaultValue={defaultValues?.skills} />
      <div className="md:col-span-2">
        <DropdownBubbleField
          label="Citizenship"
          description="Select one or more. Verified citizenship still comes from identity verification."
          placeholder="Select citizenship"
          options={citizenshipOptions}
          selected={citizenshipDeclarations}
          onChange={setCitizenshipDeclarations}
        />
      </div>
      <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
        Bio
        <textarea
          name="bio"
          defaultValue={defaultValues?.bio}
          rows={5}
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
        />
      </label>
      <div className="md:col-span-2">
        <WorkAuthorizationField
          selected={workAuthorizations}
          onChange={setWorkAuthorizations}
        />
      </div>
      <div className="md:col-span-2">
        <Submit icon={<Check size={16} aria-hidden />} label={isSaving ? "Saving..." : "Save profile"} disabled={isSaving} />
        <StatusMessage status={status} />
      </div>
    </form>
  );
}

export function ResumeUploadForm() {
  const [status, setStatus] = useState<Status>({});
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch("/api/uploads/resume", { method: "POST", body: new FormData(event.currentTarget) });
      setStatus({ ok: "Resume uploaded." });
      event.currentTarget.reset();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Upload failed" });
    }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <input name="resume" type="file" accept="application/pdf" className="w-full rounded-md border border-slate-300 bg-white px-3 py-2" />
      <Submit icon={<BriefcaseBusiness size={16} aria-hidden />} label="Upload resume" />
      <StatusMessage status={status} />
    </form>
  );
}

export function PostComposer() {
  const [status, setStatus] = useState<Status>({});
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch("/api/feed", { method: "POST", body: JSON.stringify(formJson(event.currentTarget)) });
      setStatus({ ok: "Posted." });
      event.currentTarget.reset();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Post failed" });
    }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <textarea name="body" rows={4} placeholder="Share a hiring update or professional insight" className="w-full rounded-md border border-slate-300 bg-white px-3 py-2" />
      <select name="visibility" className="rounded-md border border-slate-300 bg-white px-3 py-2">
        <option value="PUBLIC">Public</option>
        <option value="CONNECTIONS">Connections</option>
        <option value="PRIVATE">Private</option>
      </select>
      <Submit icon={<Send size={16} aria-hidden />} label="Post" />
      <StatusMessage status={status} />
    </form>
  );
}

export function NetworkButton({ targetUserId, action, label }: { targetUserId: string; action: string; label: string }) {
  const [status, setStatus] = useState<Status>({});
  async function onClick() {
    try {
      await apiFetch("/api/network", { method: "POST", body: JSON.stringify({ targetUserId, action }) });
      setStatus({ ok: "Done" });
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Failed" });
    }
  }
  return (
    <div className="flex items-center gap-2">
      <button onClick={onClick} className="focus-ring inline-flex items-center gap-2 rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800">
        <UserPlus size={16} aria-hidden />
        {label}
      </button>
      <StatusMessage status={status} compact />
    </div>
  );
}

export function CompanyForm() {
  const [status, setStatus] = useState<Status>({});
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch("/api/companies", { method: "POST", body: JSON.stringify(formJson(event.currentTarget)) });
      setStatus({ ok: "Company created." });
      event.currentTarget.reset();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Company creation failed" });
    }
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2">
      <Field label="Company name" name="name" required />
      <Field label="Website" name="website" />
      <Field label="Headquarters country" name="headquartersCountry" />
      <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
        Description
        <textarea name="description" rows={4} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2" />
      </label>
      <div className="md:col-span-2">
        <Submit icon={<Building2 size={16} aria-hidden />} label="Create company" />
        <StatusMessage status={status} />
      </div>
    </form>
  );
}

export function JobForm({ companyOptions }: { companyOptions: { id: string; name: string }[] }) {
  const [status, setStatus] = useState<Status>({});
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = formJson(event.currentTarget);
    const payload = {
      ...data,
      visaSponsorship: data.visaSponsorship === "on",
      skills: String(data.skills || "")
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
    };
    try {
      await apiFetch("/api/jobs", { method: "POST", body: JSON.stringify(payload) });
      setStatus({ ok: "Job posted." });
      event.currentTarget.reset();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Job post failed" });
    }
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2">
      <label className="block text-sm font-semibold text-slate-700">
        Company
        <select name="companyId" className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2">
          {companyOptions.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </label>
      <Field label="Title" name="title" required />
      <Field label="Country" name="country" />
      <Field label="City" name="city" />
      <Field label="Skills" name="skills" placeholder="React, Recruiting, Compliance" />
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <input name="visaSponsorship" type="checkbox" className="h-4 w-4 rounded border-slate-300" />
        Visa sponsorship available
      </label>
      <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
        Description
        <textarea name="description" rows={5} required className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2" />
      </label>
      <div className="md:col-span-2">
        <Submit icon={<BriefcaseBusiness size={16} aria-hidden />} label="Post job" />
        <StatusMessage status={status} />
      </div>
    </form>
  );
}

export function JobActionButton({ jobId, action, label }: { jobId: string; action: string; label: string }) {
  const [status, setStatus] = useState<Status>({});
  async function onClick() {
    try {
      await apiFetch("/api/jobs", { method: "PATCH", body: JSON.stringify({ jobId, action }) });
      setStatus({ ok: "Done" });
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Failed" });
    }
  }
  return (
    <div className="inline-flex items-center gap-2">
      <button onClick={onClick} className="focus-ring rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
        {label}
      </button>
      <StatusMessage status={status} compact />
    </div>
  );
}

export function MessageComposer() {
  const [status, setStatus] = useState<Status>({});
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = formJson(event.currentTarget);
    const payload = {
      recipientIds: String(data.recipientIds || "")
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
      body: data.body
    };
    try {
      await apiFetch("/api/messages", { method: "POST", body: JSON.stringify(payload) });
      setStatus({ ok: "Message sent." });
      event.currentTarget.reset();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Message failed" });
    }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Field label="Recipient user IDs" name="recipientIds" placeholder="Comma-separated user IDs" />
      <textarea name="body" rows={4} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2" />
      <Submit icon={<MessageSquarePlus size={16} aria-hidden />} label="Send message" />
      <StatusMessage status={status} />
    </form>
  );
}

export function TwoFactorSetup() {
  const [status, setStatus] = useState<Status>({});
  const [secret, setSecret] = useState("");
  const [otpauthUrl, setOtpauthUrl] = useState("");

  async function startSetup() {
    try {
      const payload = await apiFetch<{ data: { secret: string; otpauthUrl: string } }>("/api/auth/2fa/setup", {
        method: "POST",
        body: JSON.stringify({})
      });
      setSecret(payload.data.secret);
      setOtpauthUrl(payload.data.otpauthUrl);
      setStatus({ ok: "Secret created. Add it to your authenticator app, then verify a code." });
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Could not start two-factor setup" });
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch("/api/auth/2fa/verify", { method: "POST", body: JSON.stringify(formJson(event.currentTarget)) });
      setStatus({ ok: "Two-factor authentication enabled." });
      event.currentTarget.reset();
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Could not verify code" });
    }
  }

  return (
    <div className="space-y-4">
      <button onClick={startSetup} className="focus-ring inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
        <ShieldCheck size={16} aria-hidden />
        Generate secret
      </button>
      {secret && (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-950">Authenticator secret</p>
          <p className="mt-2 break-all">{secret}</p>
          <p className="mt-3 font-semibold text-slate-950">OTPAuth URI</p>
          <p className="mt-2 break-all">{otpauthUrl}</p>
        </div>
      )}
      <form onSubmit={onSubmit} className="space-y-3">
        <Field label="Six-digit code" name="token" inputMode="numeric" required />
        <Submit icon={<Check size={16} aria-hidden />} label="Enable two-factor" />
      </form>
      <StatusMessage status={status} />
    </div>
  );
}

export function AdminActionButton({
  payload,
  label
}: {
  payload: Record<string, string>;
  label: string;
}) {
  const [status, setStatus] = useState<Status>({});
  async function onClick() {
    try {
      await apiFetch("/api/admin", { method: "PATCH", body: JSON.stringify(payload) });
      setStatus({ ok: "Updated" });
    } catch (error) {
      setStatus({ error: error instanceof Error ? error.message : "Failed" });
    }
  }
  return (
    <div className="inline-flex items-center gap-2">
      <button onClick={onClick} className="focus-ring inline-flex items-center gap-2 rounded-md bg-rose-700 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-800">
        <ShieldX size={16} aria-hidden />
        {label}
      </button>
      <StatusMessage status={status} compact />
    </div>
  );
}

function Field(props: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...inputProps } = props;
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}
      <input
        {...inputProps}
        className="focus-ring mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-950 placeholder:text-slate-400 shadow-sm"
      />
    </label>
  );
}

function DropdownBubbleField({
  label,
  description,
  placeholder,
  options,
  selected,
  onChange
}: {
  label: string;
  description: string;
  placeholder: string;
  options: BubbleOption[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const [draftValue, setDraftValue] = useState("");

  function addSelected() {
    if (!draftValue || selected.includes(draftValue)) return;
    onChange([...selected, draftValue]);
    setDraftValue("");
  }

  function removeSelected(value: string) {
    onChange(selected.filter((item) => item !== value));
  }

  return (
    <fieldset>
      <legend className="text-sm font-semibold text-slate-700">{label}</legend>
      <p className="mt-1 text-xs font-medium text-slate-500">{description}</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <select
          value={draftValue}
          onChange={(event) => setDraftValue(event.target.value)}
          className="focus-ring min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={selected.includes(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={addSelected}
          disabled={!draftValue || selected.includes(draftValue)}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Plus size={16} aria-hidden />
          Add
        </button>
      </div>
      {selected.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selected.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => removeSelected(value)}
              aria-label={`Remove ${value}`}
              className="focus-ring inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50"
            >
              {value}
              <X size={12} aria-hidden />
            </button>
          ))}
        </div>
      )}
    </fieldset>
  );
}

function WorkAuthorizationField({
  selected,
  onChange
}: {
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const [kind, setKind] = useState<WorkAuthorizationKind>("self-declared work authorization");
  const [country, setCountry] = useState("");
  const draftValue = country ? formatWorkAuthorization(kind, country) : "";

  function addSelected() {
    if (!draftValue || selected.includes(draftValue)) return;
    onChange([...selected, draftValue]);
    setCountry("");
  }

  function removeSelected(value: string) {
    onChange(selected.filter((item) => item !== value));
  }

  return (
    <fieldset>
      <legend className="text-sm font-semibold text-slate-700">Work authorization</legend>
      <p className="mt-1 text-xs font-medium text-slate-500">
        Self-declared; not independently verified by the platform.
      </p>
      <div className="mt-3 grid gap-2 md:grid-cols-[0.9fr_1fr_auto]">
        <select
          value={kind}
          onChange={(event) => setKind(event.target.value as WorkAuthorizationKind)}
          className="focus-ring min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
        >
          {workAuthorizationKinds.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          className="focus-ring min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
        >
          <option value="">Select country</option>
          {countries.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={addSelected}
          disabled={!draftValue || selected.includes(draftValue)}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Plus size={16} aria-hidden />
          Add
        </button>
      </div>
      {selected.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selected.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => removeSelected(value)}
              aria-label={`Remove ${value}`}
              className="focus-ring inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50"
            >
              {value}
              <X size={12} aria-hidden />
            </button>
          ))}
        </div>
      )}
    </fieldset>
  );
}

function Submit({ icon, label, disabled = false }: { icon: ReactNode; label: string; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="focus-ring inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
    >
      {icon}
      {label}
    </button>
  );
}

function StatusMessage({ status, compact = false }: { status: Status; compact?: boolean }) {
  if (!status.ok && !status.error) return null;
  return (
    <p className={`${compact ? "text-xs" : "mt-2 text-sm"} font-semibold ${status.ok ? "text-teal-800" : "text-rose-700"}`}>
      {status.ok ?? status.error}
    </p>
  );
}
