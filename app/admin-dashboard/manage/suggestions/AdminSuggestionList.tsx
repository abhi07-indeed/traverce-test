"use client";

import { useState, type ReactNode } from "react";
import {
  Archive,
  Check,
  Clock,
  Inbox,
  RotateCcw,
  X,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ConfirmDeleteButton from "@/components/ui/custom/ConfirmDeleteButton";
import SuggestionCard, {
  type Suggestion,
} from "@/components/ui/custom/SuggestionCard";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { deleteSuggestion, setSuggestionStatus } from "../../actions";

const statuses = ["pending", "approved", "declined", "archived"] as const;
type SuggestionStatus = (typeof statuses)[number];

const statusConfig: Record<
  SuggestionStatus,
  {
    variant: "default" | "outline" | "destructive";
    icon: LucideIcon;
    className: string;
  }
> = {
  pending: { variant: "default", icon: Clock, className: "" },
  approved: {
    variant: "outline",
    icon: Check,
    className: "bg-green-300 text-green-950",
  },
  declined: { variant: "destructive", icon: X, className: "" },
  archived: { variant: "outline", icon: Archive, className: "" },
};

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
          {filteredSuggestions.map((suggestion) => {
            const status =
              statusConfig[suggestion.status as SuggestionStatus] ??
              statusConfig.pending;
            const StatusIcon = status.icon;

            return (
              <SuggestionCard
                key={suggestion.id}
                suggestion={suggestion}
                showVoteButtons={false}
                headerAddon={
                  <Badge variant={status.variant} className={status.className}>
                    <StatusIcon />
                    {suggestion.status}
                  </Badge>
                }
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
                      className="ml-auto"
                    />
                  </>
                }
              />
            );
          })}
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
