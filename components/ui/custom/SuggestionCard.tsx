import type { ReactNode } from "react";
import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemMedia,
  ItemHeader,
  ItemActions,
  ItemSeparator,
  ItemContent,
  ItemFooter,
} from "@/components/ui/item";
import SuggestionVoteButtons from "@/components/ui/custom/SuggestionVoteButtons";
import SuggestionTagIcon from "@/components/ui/custom/SuggestionTagIcon";
import type { UserVoteState } from "@/app/db/types";

export type Suggestion = {
  id: number;
  created_at: Date | string;
  user_id?: string | null;
  username: string;
  user_profile: string | null;
  description: string;
  upvotes: number;
  downvotes: number;
  tags: string[];
  status: "approved" | "declined" | "archived" | "pending";
};

export default function SuggestionCard({
  suggestion,
  userVote = 0,
  isAuthenticated = false,
  showVoteButtons = true,
  headerAddon,
  addon,
}: {
  suggestion: Suggestion;
  userVote?: UserVoteState;
  isAuthenticated?: boolean;
  showVoteButtons?: boolean;
  headerAddon?: ReactNode;
  addon?: ReactNode;
}) {
  const cleanDate = new Date(suggestion.created_at).toDateString();

  return (
    <Item
      variant="outline"
      className="flex-col items-stretch gap-3 bg-card px-4 py-4 shadow-md"
    >
      <ItemHeader className="justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <ItemMedia>
            <Avatar>
              <AvatarImage src={suggestion.user_profile ?? undefined} />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <div className="min-w-0">
            <p className="truncate font-bold">{suggestion.username}</p>
            <p className="font-light">{cleanDate}</p>
          </div>
        </div>
        {headerAddon}
      </ItemHeader>

      <ItemContent className="min-w-0 text-left wrap-anywhere">
        {suggestion.description}
      </ItemContent>

      {showVoteButtons && (
        <ItemActions className="justify-start">
          <SuggestionVoteButtons
            suggestionId={suggestion.id}
            initialUpvotes={suggestion.upvotes}
            initialDownvotes={suggestion.downvotes}
            initialUserVote={userVote}
            isAuthenticated={isAuthenticated}
          />
        </ItemActions>
      )}

      {!addon && <ItemSeparator className="my-0" />}
      <ItemFooter
        className={
          addon
            ? "-mx-4 flex-wrap justify-between gap-2 rounded-none border-y-2 bg-muted/50 px-4 py-2.5"
            : "flex-wrap justify-between gap-2"
        }
      >
        <div className="flex flex-wrap gap-2">
          {suggestion.tags.map((tag) => (
            <Badge key={tag} className="font-light">
              <SuggestionTagIcon tag={tag} />
              {tag}
            </Badge>
          ))}
        </div>
        {!showVoteButtons && (
          <div className="ml-auto flex items-center gap-3 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ArrowBigUp className="size-4" />
              {suggestion.upvotes}
            </span>
            <span className="inline-flex items-center gap-1">
              <ArrowBigDown className="size-4" />
              {suggestion.downvotes}
            </span>
          </div>
        )}
      </ItemFooter>

      {addon && (
        <div className="flex flex-wrap items-center gap-2">{addon}</div>
      )}
    </Item>
  );
}
