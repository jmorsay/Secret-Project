import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { PostComposer } from "@/components/forms";
import { IdentityBadge } from "@/components/badges";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  await requirePageUser();
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: { include: { profile: true, identity: true } },
      comments: { orderBy: { createdAt: "desc" }, take: 3, include: { author: true } },
      likes: true,
      shares: true
    }
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">News feed</h1>
        <div className="mt-5">
          <PostComposer />
        </div>
      </section>
      <section className="space-y-4">
        {posts.map((post) => (
          <article key={post.id} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-slate-950">{post.author.name}</h2>
                <p className="text-sm text-slate-600">{post.author.profile?.headline}</p>
              </div>
              <IdentityBadge verified={post.author.identity?.status === "VERIFIED"} />
            </div>
            <p className="mt-4 whitespace-pre-wrap text-slate-800">{post.body}</p>
            <div className="mt-4 text-sm text-slate-500">
              {post.likes.length} likes · {post.comments.length} comments · {post.shares.length} shares
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
