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
}: {
  suggestion: Suggestion;
  userVote?: UserVoteState;
  isAuthenticated?: boolean;
}) {
  const cleanDate = new Date(suggestion.created_at).toDateString();

  return (
    <Item
      variant="outline"
      className="flex-col items-stretch gap-3 bg-card px-4 py-4 shadow-md"
    >
      <ItemHeader className="justify-start">
        <ItemMedia>
          <Avatar>
            <AvatarImage src={suggestion.user_profile ?? undefined} />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <div className="justify-start">
          <p className="font-bold">{suggestion.username}</p>
          <p className="font-light">{cleanDate}</p>
        </div>
      </ItemHeader>

      <ItemContent className="min-w-0 text-left wrap-anywhere">
        {suggestion.description}
      </ItemContent>

      <ItemActions className="justify-start">
        <SuggestionVoteButtons
          suggestionId={suggestion.id}
          initialUpvotes={suggestion.upvotes}
          initialDownvotes={suggestion.downvotes}
          initialUserVote={userVote}
          isAuthenticated={isAuthenticated}
        />
      </ItemActions>

      <ItemSeparator className="my-0" />
      <ItemFooter className="flex-wrap justify-start gap-2">
        {suggestion.tags.map((tag) => (
          <Badge key={tag} className="font-light">
            <SuggestionTagIcon tag={tag} />
            {tag}
          </Badge>
        ))}
      </ItemFooter>
    </Item>
  );
}
