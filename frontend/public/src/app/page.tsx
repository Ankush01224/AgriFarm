import { redirect } from "next/navigation";
import { requireRole, routeForRole } from "@/lib/require-role";

export default async function Home() {
  const session = await requireRole();
  redirect(routeForRole(session.role));
}
