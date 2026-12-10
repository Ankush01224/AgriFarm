import Dashboard from "@/components/Dashboard";
import { requireRole } from "@/lib/require-role";

export default async function FarmerPage() {
  await requireRole("farmer");
  return <Dashboard initialRole="farmer" />;
}
