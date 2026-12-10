"use client";

import { useState } from "react";
import SuggestionCard, {
  type Suggestion,
} from "@/components/ui/custom/SuggestionCard";
import {
  Combobox,
  ComboboxClear,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import type { UserVoteState } from "@/app/db/types";
import { deleteOwnSuggestion } from "@/app/suggestions/actions";
import ConfirmDeleteButton from "@/components/ui/custom/ConfirmDeleteButton";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../input-group";
import { SearchIcon, SlidersHorizontal, UserRound } from "lucide-react";
import SuggestionTagIcon from "@/components/ui/custom/SuggestionTagIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SuggestionList({
  suggestions,
  mySuggestions = [],
  userVotes,
  isAuthenticated,
  currentUserId = null,
}: {
  suggestions: Suggestion[];
  mySuggestions?: Suggestion[];
  userVotes: Record<number, UserVoteState>;
  isAuthenticated: boolean;
  currentUserId?: string | null;
}) {
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showMine, setShowMine] = useState(false);
  const activeSuggestions = showMine ? mySuggestions : suggestions;
  const tags = [...new Set(activeSuggestions.flatMap(({ tags }) => tags))].sort();
  const search = query.trim().toLowerCase();
  const filteredSuggestions = activeSuggestions.filter((suggestion) => {
    const searchText = `${suggestion.description} ${suggestion.username} ${suggestion.tags.join(" ")}`;
    return (
      searchText.toLowerCase().includes(search) &&
      (!selectedTags.length ||
        selectedTags.some((tag) => suggestion.tags.includes(tag)))
    );
  });

  const anchor = useComboboxAnchor();

  return (
    <>
      <Card>
        <CardContent className="flex flex-col gap-3">
          <InputGroup className="h-12">
            <InputGroupInput
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>

          <Combobox
            multiple
            items={tags}
            value={selectedTags}
            onValueChange={setSelectedTags}
          >
            <ComboboxChips ref={anchor} className="w-full min-w-0">
              <ComboboxValue>
                {(values) => (
                  <>
                    <SlidersHorizontal aria-hidden="true" className="ml-1 size-4 shrink-0 text-muted-foreground" />
                    {values.map((tag: string) => (
                      <ComboboxChip key={tag}>
                        <SuggestionTagIcon tag={tag} />
                        {tag}
                      </ComboboxChip>
                    ))}
                    <ComboboxChipsInput placeholder={selectedTags.length == 0 ? "Filter by tags" : undefined} className={"overflow-scroll"} />
                  </>
                )}
              </ComboboxValue>
              <ComboboxClear />
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
              <ComboboxEmpty>No tags found.</ComboboxEmpty>
              <ComboboxList>
                {(tag) => (
                  <ComboboxItem key={tag} value={tag}>
                    <SuggestionTagIcon tag={tag} />
                    {tag}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          {isAuthenticated && (
            <Button
              className="w-full"
              type="button"
              size="sm"
              variant={showMine ? "default" : "outline"}
              aria-pressed={showMine}
              onClick={() => setShowMine((prev) => !prev)}
            >
              <UserRound />
              My submissions
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        {filteredSuggestions.length ? (
          filteredSuggestions.map((suggestion) => (
            <SuggestionCard
              key={suggestion.id}
              suggestion={suggestion}
              userVote={userVotes[suggestion.id] ?? 0}
              isAuthenticated={isAuthenticated}
              showStatus={showMine}
              headerAddon={
                currentUserId && suggestion.user_id === currentUserId ? (
                  <ConfirmDeleteButton
                    action={deleteOwnSuggestion}
                    fields={{ id: suggestion.id }}
                    title="Delete suggestion?"
                    description="This will permanently delete your suggestion."
                    size="icon-xs"
                    ariaLabel="Delete suggestion"
                    successMessage="Suggestion deleted."
                  />
                ) : undefined
              }
            />
          ))
        ) : (
          <p>
            {showMine && mySuggestions.length === 0
              ? "You haven't submitted any suggestions yet."
              : "No suggestions match your search and filters"}
          </p>
        )}
      </div>
    </>
  );
}
