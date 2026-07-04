import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { CitizenshipBadge, IdentityBadge, SelfDeclaredBadge } from "@/components/badges";
import { NetworkButton } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function NetworkPage() {
  const user = await requirePageUser();
  const [people, pending] = await Promise.all([
    prisma.user.findMany({
      where: {
        id: { not: user.id },
        profile: { publicAt: { not: null } },
        identity: { status: "VERIFIED" },
        accountStatus: "ACTIVE"
      },
      include: { profile: true, identity: true, skills: { include: { skill: true } } },
      take: 30
    }),
    prisma.connection.findMany({
      where: { recipientId: user.id, status: "PENDING" },
      include: { requester: { include: { profile: true, identity: true } } }
    })
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Network</h1>
        <p className="mt-2 text-sm text-slate-600">Only verified public profiles appear here.</p>
      </section>
      {pending.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-950">Connection requests</h2>
          {pending.map((request) => (
            <article key={request.id} className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">{request.requester.name}</span>
                <div className="flex gap-2">
                  <NetworkButton targetUserId={request.requesterId} action="accept" label="Accept" />
                  <NetworkButton targetUserId={request.requesterId} action="reject" label="Reject" />
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {people.map((person) => (
          <article key={person.id} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <img src={person.image || "https://i.pravatar.cc/96"} alt="" className="h-14 w-14 rounded-md object-cover" />
              <div>
                <h2 className="font-semibold text-slate-950">{person.name}</h2>
                <p className="text-sm text-slate-600">{person.profile?.headline}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <IdentityBadge verified />
              <CitizenshipBadge country={person.identity?.citizenshipCountry} />
              <SelfDeclaredBadge />
            </div>
            <div className="mt-4 flex gap-2">
              <NetworkButton targetUserId={person.id} action="connect" label="Connect" />
              <NetworkButton targetUserId={person.id} action="follow" label="Follow" />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
