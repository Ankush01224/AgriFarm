import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readSession, SESSION_COOKIE, type Role } from "@/lib/auth";

const roleRoutes: Record<Role, string> = { farmer: "/farmer", worker: "/worker", buyer: "/buyer" };

export async function requireRole(role?: Role) {
  const cookieStore = await cookies();
  const session = readSession(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) redirect("/auth");
  if (role && session.role !== role) redirect(roleRoutes[session.role]);
  return session;
}

export function routeForRole(role: Role) {
  return roleRoutes[role];
}
