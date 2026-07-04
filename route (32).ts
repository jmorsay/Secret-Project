import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { ProfileForm, ResumeUploadForm } from "@/components/forms";
import { CitizenshipBadge, IdentityBadge, SelfDeclaredBadge } from "@/components/badges";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requirePageUser();
  const me = await prisma.user.findUnique({
    where: { id: user.id },
    include: { profile: true, identity: true, skills: { include: { skill: true } } }
  });
  const verified = me?.identity?.status === "VERIFIED";
  const defaultValues = {
    name: me?.name ?? "",
    headline: me?.profile?.headline ?? "",
    bio: me?.profile?.bio ?? "",
    country: me?.profile?.country ?? "",
    city: me?.profile?.city ?? "",
    profilePhotoUrl: me?.profile?.profilePhotoUrl ?? "",
    citizenshipDeclarations: me?.profile?.citizenshipDeclarations ?? "",
    workAuthorization: me?.profile?.workAuthorization ?? "",
    skills: me?.skills.map((item) => item.skill.name).join(", ") ?? ""
  };

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-slate-200 bg-white/95 p-6 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-teal-700">Profile workspace</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-950">Edit profile</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Public visibility unlocks after identity and citizenship verification. Work authorization remains
              self-declared everywhere it appears.
            </p>
          </div>
          <div className="flex max-w-xl flex-wrap gap-2">
            <IdentityBadge verified={verified} />
            {verified && <CitizenshipBadge country={me?.identity?.citizenshipCountry} />}
            <SelfDeclaredBadge />
          </div>
        </div>
      </section>
      <section className="rounded-md border border-slate-200 bg-white/95 p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-950">Professional details</h2>
        <p className="mt-2 text-sm text-slate-600">Keep the profile concise, searchable, and recruiter-ready.</p>
        <div className="mt-6">
          <ProfileForm defaultValues={defaultValues} />
        </div>
      </section>
      <section className="rounded-md border border-slate-200 bg-white/95 p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-950">Resume</h2>
        <p className="mt-2 text-sm text-slate-600">
          PDF resumes are stored as user files. Identity documents are never stored here.
        </p>
        <div className="mt-4">
          <ResumeUploadForm />
        </div>
      </section>
    </div>
  );
}
