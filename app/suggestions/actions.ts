"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import {
  castSuggestionVote,
  insertSuggestion,
  type CastVoteResult,
  type VoteDirection,
} from "../db/actions";

export async function createSuggestion(
  formData: FormData
): Promise<{ error: string | null }> {
  const description = formData.get("description");
  const tags = formData.getAll("tags");

  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Please sign in to submit a suggestion." };
  }

  const newSuggestion = {
    user_id: session.user.id,
    username: session.user.name,
    user_profile: session.user.image,
    description,
    upvotes: 0,
    downvotes: 0,
    tags,
    status: "pending",
  };

  const { error } = await insertSuggestion(newSuggestion);

  if (error) {
    return { error: error.message };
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
      error: error?.message ?? "Failed to register vote.",
    };
  }

  revalidatePath("/suggestions");

  return { data, error: null };
}
