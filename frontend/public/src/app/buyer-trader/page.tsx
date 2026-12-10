import Dashboard from "@/components/Dashboard";
import { requireRole } from "@/lib/require-role";

export default async function TraderPage() {
  await requireRole("buyer");
  return <Dashboard initialRole="buyer" />;
}
