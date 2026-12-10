import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/require-admin";

export default async function ManageFacultyDataPage() {
  await requireAdmin();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <Button
        render={<Link href="/admin-dashboard" />}
        variant="outline"
        size="sm"
        className="w-fit"
      >
        <ArrowLeft />
        Admin dashboard
      </Button>
      <h1 className="font-head text-3xl">Manage faculty data</h1>
      <Card>
        <CardContent>No faculty records yet.</CardContent>
      </Card>
    </div>
  );
}
