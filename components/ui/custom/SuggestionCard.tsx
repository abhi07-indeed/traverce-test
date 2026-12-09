import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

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
import type { UserVoteState } from "@/app/db/actions";

export type Suggestion = {
  id: number;
  created_at: Date;
  user_id?: string | null;
  username: string;
  user_profile: string;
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
    <Card className="p-0">
      <Item variant={"outline"}>
        <ItemHeader className="justify-start">
          <ItemMedia>
            <Avatar>
              <AvatarImage src={suggestion.user_profile} />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <div className="justify-start">
            <p className="font-bold">{suggestion.username}</p>
            <p className="font-light">{cleanDate}</p>
          </div>
        </ItemHeader>

        <ItemContent className="text-justify wrap-anywhere">
          {suggestion.description}
        </ItemContent>

        <ItemActions>
          <SuggestionVoteButtons
            suggestionId={suggestion.id}
            initialUpvotes={suggestion.upvotes}
            initialDownvotes={suggestion.downvotes}
            initialUserVote={userVote}
            isAuthenticated={isAuthenticated}
          />
        </ItemActions>

        <ItemSeparator className={"mb-0"} />
        <ItemFooter className="flex flex-row justify-start">
          {suggestion.tags.map((tag) => {
            return (
              <Badge key={tag} className="font-light">
                <SuggestionTagIcon tag={tag} />
                {tag}
              </Badge>
            );
          })}
        </ItemFooter>
      </Item>
    </Card>
  );
}
