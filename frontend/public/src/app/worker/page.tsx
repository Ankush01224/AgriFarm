import Dashboard from "@/components/Dashboard";
import { requireRole } from "@/lib/require-role";

export default async function WorkerPage() {
  await requireRole("worker");
  return <Dashboard initialRole="worker" />;
}
