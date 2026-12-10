"use client";

import { useState, type ReactNode } from "react";
import {
  Archive,
  Check,
  Inbox,
  RotateCcw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ConfirmDeleteButton from "@/components/ui/custom/ConfirmDeleteButton";
import SuggestionCard, {
  statusConfig,
  type Suggestion,
} from "@/components/ui/custom/SuggestionCard";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { deleteSuggestion, setSuggestionStatus } from "../../actions";

const statuses = ["pending", "approved", "declined", "archived"] as const;

function StatusButton({
  id,
  status,
  label,
  icon,
  variant = "secondary",
}: {
  id: number;
  status: string;
  label: string;
  icon: ReactNode;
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
        {icon}
        {label}
      </Button>
    </form>
  );
}

export default function AdminSuggestionList({
  suggestions,
}: {
  suggestions: Suggestion[];
}) {
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  const filteredSuggestions = suggestions.filter(
    (suggestion) =>
      !selectedStatuses.length ||
      selectedStatuses.includes(suggestion.status)
  );

  return (
    <>
      <ToggleGroup
        multiple
        variant="outline"
        value={selectedStatuses}
        onValueChange={setSelectedStatuses}
        className="w-full flex-wrap"
      >
        {statuses.map((status) => {
          const Icon = statusConfig[status].icon;
          return (
            <ToggleGroupItem key={status} value={status} className="capitalize">
              <Icon />
              {status}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>

      {filteredSuggestions.length ? (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          {filteredSuggestions.map((suggestion) => (
              <SuggestionCard
                key={suggestion.id}
                suggestion={suggestion}
                showStatus
                showVoteButtons={false}
                addon={
                  <>
                    {suggestion.status === "archived" ? (
                      <StatusButton
                        id={suggestion.id}
                        status="pending"
                        label="Restore"
                        icon={<RotateCcw />}
                      />
                    ) : (
                      <>
                        {suggestion.status !== "approved" && (
                          <StatusButton
                            id={suggestion.id}
                            status="approved"
                            label="Approve"
                            icon={<Check />}
                            variant="default"
                          />
                        )}
                        {suggestion.status !== "declined" && (
                          <StatusButton
                            id={suggestion.id}
                            status="declined"
                            label="Decline"
                            icon={<X />}
                            variant="destructive"
                          />
                        )}
                        <StatusButton
                          id={suggestion.id}
                          status="archived"
                          label="Archive"
                          icon={<Archive />}
                          variant="outline"
                        />
                      </>
                    )}
                    <ConfirmDeleteButton
                      action={deleteSuggestion}
                      fields={{ id: suggestion.id }}
                      title="Delete suggestion?"
                      description="This permanently deletes this suggestion."
                      size="icon-sm"
                      ariaLabel="Delete suggestion"
                      successMessage="Suggestion deleted."
                      className="ml-auto"
                    />
                  </>
                }
              />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex items-center gap-2 text-muted-foreground">
            <Inbox className="size-4" />
            No suggestions match your filter.
          </CardContent>
        </Card>
      )}
    </>
  );
}
