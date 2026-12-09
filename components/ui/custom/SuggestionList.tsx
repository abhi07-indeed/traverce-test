"use client";

import { useState } from "react";
import SuggestionCard, {
  type Suggestion,
} from "@/components/ui/custom/SuggestionCard";
import { Input } from "@/components/ui/input";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox";
import type { UserVoteState } from "@/app/db/actions";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../input-group";
import { SearchIcon } from "lucide-react";

export default function SuggestionList({
  suggestions,
  userVotes,
  isAuthenticated,
}: {
  suggestions: Suggestion[];
  userVotes: Record<number, UserVoteState>;
  isAuthenticated: boolean;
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

  return (
    <>
      {/* <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search suggestions"
        aria-label="Search suggestions"
        className="h-15"
      /> */}

      <InputGroup className="h-15">
        <InputGroupInput
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search suggestions"
          aria-label="Search suggestions"
          className="h-15"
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
        <ComboboxChips className="w-full">
          <ComboboxValue>
            {(values) => (
              <>
                {values.map((tag: string) => (
                  <ComboboxChip key={tag}>{tag}</ComboboxChip>
                ))}
                <ComboboxChipsInput placeholder="Filter by tags" />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxEmpty>No tags found.</ComboboxEmpty>
          <ComboboxList>
            {(tag) => (
              <ComboboxItem key={tag} value={tag}>
                {tag}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <div className="flex flex-col gap-3">
        {filteredSuggestions.length ? (
          filteredSuggestions.map((suggestion) => (
            <SuggestionCard
              key={suggestion.id}
              suggestion={suggestion}
              userVote={userVotes[suggestion.id] ?? 0}
              isAuthenticated={isAuthenticated}
            />
          ))
        ) : (
          <p>No suggestions match your search and filters</p>
        )}
      </div>
    </>
  );
}
