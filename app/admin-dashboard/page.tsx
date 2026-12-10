import { requireAdmin } from "@/lib/auth/require-admin";

export default async function AdminDashboard() {
  await requireAdmin();
  return <h1 className="font-head text-2xl">Admin dashboard</h1>;
}
