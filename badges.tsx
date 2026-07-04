import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { auth } from "@/auth";

export async function requirePageUser(roles?: Role[]) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (roles?.length && !roles.includes(session.user.role as Role)) redirect("/dashboard");
  return session.user;
}
