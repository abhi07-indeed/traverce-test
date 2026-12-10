import Link from "next/link";
import { ArrowLeft, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminSuggestions } from "../../data";
import AdminSuggestionList from "./AdminSuggestionList";

export default async function ManageSuggestionsPage() {
  const suggestions = await getAdminSuggestions();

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
          Manage suggestions
        </h1>
      </div>

      {suggestions.length ? (
        <AdminSuggestionList suggestions={suggestions} />
      ) : (
        <Card>
          <CardContent className="flex items-center gap-2 text-muted-foreground">
            <Inbox className="size-4" />
            No suggestions yet.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
