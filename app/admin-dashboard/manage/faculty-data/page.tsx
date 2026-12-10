import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireStaff } from "@/lib/auth/require-admin";

export default async function ManageFacultyDataPage() {
  await requireStaff();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button
          render={<Link href="/admin-dashboard" />}
          nativeButton={false}
          variant="outline"
          size="icon-sm"
          aria-label="Back to admin dashboard"
        >
          <ArrowLeft />
        </Button>
        <h1 className="text-2xl font-semibold sm:text-3xl">
          Manage faculty data
        </h1>
      </div>
      <Card>
        <CardContent>No faculty records yet.</CardContent>
      </Card>
    </div>
  );
}
