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
import { SearchIcon, SlidersHorizontal } from "lucide-react";
import SuggestionTagIcon from "@/components/ui/custom/SuggestionTagIcon";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SuggestionList({
  suggestions,
  userVotes,
  isAuthenticated,
  currentUserId = null,
}: {
  suggestions: Suggestion[];
  userVotes: Record<number, UserVoteState>;
  isAuthenticated: boolean;
  currentUserId?: string | null;
}) {
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const tags = [...new Set(suggestions.flatMap(({ tags }) => tags))].sort();
  const search = query.trim().toLowerCase();
  const filteredSuggestions = suggestions.filter((suggestion) => {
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
              headerAddon={
                currentUserId && suggestion.user_id === currentUserId ? (
                  <ConfirmDeleteButton
                    action={deleteOwnSuggestion}
                    fields={{ id: suggestion.id }}
                    title="Delete suggestion?"
                    description="This will permanently delete your suggestion."
                    size="icon-xs"
                    ariaLabel="Delete suggestion"
                  />
                ) : undefined
              }
            />
          ))
        ) : (
          <p>No suggestions match your search and filters</p>
        )}
      </div>
    </>
  );
}
