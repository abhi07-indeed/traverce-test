import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminSuggestions } from "../../data";
import { setSuggestionStatus } from "../../actions";

function StatusButton({
  id,
  status,
  label,
  variant = "secondary",
}: {
  id: number;
  status: string;
  label: string;
  variant?: "default" | "secondary" | "destructive" | "outline";
}) {
  return (
    <form action={setSuggestionStatus}>
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        name="status"
        value={status}
        variant={variant}
        size="sm"
      >
        {label}
      </Button>
    </form>
  );
}

export default async function ManageSuggestionsPage() {
  const suggestions = await getAdminSuggestions();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="flex items-center gap-2">
        <Button
          render={<Link href="/admin-dashboard" />}
          nativeButton={false}
          variant="outline"
          size="icon-sm"
          aria-label="Back to admin dashboard"
        >
          <ArrowLeft />
        </Button>
        <span>Admin dashboard</span>
      </div>
      <h1 className="font-head text-3xl">Manage suggestions</h1>
      {suggestions.length ? (
        <div className="flex flex-col gap-3">
          {suggestions.map((suggestion) => (
            <Card key={suggestion.id}>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        suggestion.status === "pending" ? "default" : "outline"
                      }
                    >
                      {suggestion.status}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {suggestion.username} ·{" "}
                      {new Date(suggestion.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-sm">
                    ↑ {suggestion.upvotes} · ↓ {suggestion.downvotes}
                  </span>
                </div>

                <p className="wrap-anywhere">{suggestion.description}</p>

                <div className="flex flex-wrap gap-2">
                  {suggestion.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {suggestion.status === "archived" ? (
                    <StatusButton
                      id={suggestion.id}
                      status="pending"
                      label="Restore to pending"
                    />
                  ) : (
                    <>
                      {suggestion.status !== "approved" && (
                        <StatusButton
                          id={suggestion.id}
                          status="approved"
                          label="Approve"
                          variant="default"
                        />
                      )}
                      {suggestion.status !== "declined" && (
                        <StatusButton
                          id={suggestion.id}
                          status="declined"
                          label="Decline"
                          variant="destructive"
                        />
                      )}
                      <StatusButton
                        id={suggestion.id}
                        status="archived"
                        label="Archive"
                        variant="outline"
                      />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent>No suggestions yet.</CardContent>
        </Card>
      )}
    </div>
  );
}
