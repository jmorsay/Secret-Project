import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { MessageComposer } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = await requirePageUser();
  const [threads, people] = await Promise.all([
    prisma.messageThread.findMany({
      where: { members: { some: { userId: user.id } } },
      orderBy: { updatedAt: "desc" },
      include: {
        members: { include: { user: { select: { id: true, name: true } } } },
        messages: { orderBy: { createdAt: "desc" }, take: 5, include: { sender: true } }
      }
    }),
    prisma.user.findMany({
      where: { id: { not: user.id }, profile: { publicAt: { not: null } }, identity: { status: "VERIFIED" } },
      take: 8,
      select: { id: true, name: true }
    })
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Direct messaging</h1>
        <p className="mt-2 text-sm text-slate-600">Start a thread with verified members.</p>
        <div className="mt-5">
          <MessageComposer />
        </div>
        <div className="mt-6">
          <h2 className="text-sm font-bold text-slate-700">Visible user IDs</h2>
          <ul className="mt-2 space-y-1 text-xs text-slate-600">
            {people.map((person) => (
              <li key={person.id}>{person.name}: {person.id}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="space-y-4">
        {threads.map((thread) => (
          <article key={thread.id} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">
              {thread.members.map((member) => member.user.name).join(", ")}
            </h2>
            <div className="mt-3 space-y-2">
              {thread.messages.map((message) => (
                <p key={message.id} className="rounded-md bg-slate-50 p-3 text-sm text-slate-700">
                  <span className="font-semibold">{message.sender.name}: </span>
                  {message.body}
                </p>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
