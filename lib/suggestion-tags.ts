export const suggestionTags = [
  "Faculty",
  "Cabin",
  "Time",
  "Office",
  "General",
] as const;

export type SuggestionTag = (typeof suggestionTags)[number];
