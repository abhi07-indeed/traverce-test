"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { suggestionTags, type SuggestionTag } from "@/lib/suggestion-tags";
import { supabase } from "@/lib/supabase/server";
import { castSuggestionVote, insertSuggestion } from "../db/actions";
import type { CastVoteResult, NewSuggestion, VoteDirection } from "../db/types";

export async function createSuggestion(
  formData: FormData
): Promise<{ error: string | null }> {
  const descriptionValue = formData.get("description");
  const tagValues = formData.getAll("tags");

  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Please sign in to submit a suggestion." };
  }

  if (typeof descriptionValue !== "string") {
    return { error: "Please enter a description." };
  }

  const description = descriptionValue.trim();
  const tags = tagValues.filter(
    (tag): tag is SuggestionTag =>
      typeof tag === "string" &&
      suggestionTags.includes(tag as SuggestionTag)
  );
  if (
    description.length < 20 ||
    description.length > 1024 ||
    tags.length !== tagValues.length ||
    tags.length === 0 ||
    tags.length > suggestionTags.length
  ) {
    return { error: "Enter a 20–1024 character description and valid tags." };
  }

  const newSuggestion: NewSuggestion = {
    user_id: session.user.id,
    username: session.user.name ?? "User",
    user_profile: session.user.image ?? null,
    description,
    upvotes: 0,
    downvotes: 0,
    tags,
    status: "pending",
  };

  const { error } = await insertSuggestion(newSuggestion);

  if (error) {
    return { error: "Could not submit your suggestion. Please try again." };
  }

  revalidatePath("/suggestions");

  return { error: null };
}

export async function voteSuggestion(
  suggestionId: number,
  voteType: VoteDirection
): Promise<{ data: CastVoteResult | null; error: string | null }> {
  if (!Number.isInteger(suggestionId) || suggestionId <= 0) {
    return { data: null, error: "Invalid suggestion ID." };
  }

  if (voteType !== 1 && voteType !== -1) {
    return { data: null, error: "Invalid vote type." };
  }

  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return { data: null, error: "Please sign in to vote." };
  }

  const { data, error } = await castSuggestionVote(
    suggestionId,
    userId,
    voteType
  );

  if (error || !data) {
    return {
      data: null,
      error: "Could not register your vote. Please try again.",
    };
  }

  revalidatePath("/suggestions");

  return { data, error: null };
}

export async function deleteOwnSuggestion(
  formData: FormData
): Promise<{ error: string | null }> {
  const suggestionId = Number(formData.get("id"));
  if (!Number.isSafeInteger(suggestionId) || suggestionId <= 0) {
    return { error: "Invalid suggestion ID." };
  }

  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return { error: "Please sign in to delete a suggestion." };
  }

  const { data, error } = await supabase
    .from("suggestions")
    .delete()
    .eq("id", suggestionId)
    .eq("user_id", userId)
    .select("id");

  if (error) {
    return { error: "Could not delete your suggestion. Please try again." };
  }

  if (!data || data.length === 0) {
    return { error: "Suggestion not found or you do not own it." };
  }

  revalidatePath("/suggestions");
  revalidatePath("/admin-dashboard");
  revalidatePath("/admin-dashboard/manage/suggestions");

  return { error: null };
}
