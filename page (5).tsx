import { CheckCircle2, Info, ShieldCheck, XCircle } from "lucide-react";

const countryCodeByName: Record<string, string> = {
  argentina: "AR",
  australia: "AU",
  brazil: "BR",
  canada: "CA",
  chile: "CL",
  china: "CN",
  france: "FR",
  germany: "DE",
  india: "IN",
  ireland: "IE",
  italy: "IT",
  japan: "JP",
  mexico: "MX",
  netherlands: "NL",
  newzealand: "NZ",
  portugal: "PT",
  singapore: "SG",
  spain: "ES",
  unitedkingdom: "GB",
  uk: "GB",
  greatbritain: "GB",
  unitedstates: "US",
  unitedstatesofamerica: "US",
  usa: "US",
  us: "US"
};

function countryToFlag(country: string) {
  const normalized = country.toLowerCase().replace(/[^a-z]/g, "");
  const code = /^[a-z]{2}$/i.test(country.trim()) ? country.trim().toUpperCase() : countryCodeByName[normalized];
  if (!code) return country;

  return Array.from(code)
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join("");
}

function citizenshipFlags(country?: string | null) {
  if (!country) return "";
  return country
    .split(/,|;|\/|\band\b/i)
    .map((item) => item.trim())
    .filter(Boolean)
    .map(countryToFlag)
    .join(" ");
}

export function IdentityBadge({ verified }: { verified: boolean }) {
  const Icon = verified ? ShieldCheck : XCircle;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${
        verified ? "bg-teal-100 text-teal-900" : "bg-slate-100 text-slate-600"
      }`}
    >
      <Icon size={14} aria-hidden />
      {verified ? "Identity verified" : "Not public"}
    </span>
  );
}

export function CitizenshipBadge({ country }: { country?: string | null }) {
  const flags = citizenshipFlags(country);

  return (
    <span
      className="inline-flex items-center gap-1 rounded-md bg-sky-100 px-2 py-1 text-xs font-semibold text-sky-900"
      aria-label={country ? `Verified citizenship: ${country}` : "Citizenship pending"}
    >
      <CheckCircle2 size={14} aria-hidden />
      {country ? `Verified citizenship: ${flags}` : "Citizenship pending"}
    </span>
  );
}

export function SelfDeclaredBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">
      <Info size={14} aria-hidden />
      Work authorization self-declared
    </span>
  );
}
