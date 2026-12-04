"use server";

import { supabase } from "@/lib/supabase/server";

export type VoteDirection = 1 | -1;
export type UserVoteState = VoteDirection | 0;

export type CastVoteResult = {
  upvotes: number;
  downvotes: number;
  user_vote: UserVoteState;
};

export async function retrieveSuggestions() {
  const { data, error } = await supabase
    .from("suggestions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.log(error.message);
  }

  return { data, error };
}

export async function insertSuggestion(suggestion: Record<string, unknown>) {
  const { error } = await supabase.from("suggestions").insert(suggestion);

  if (error) {
    console.log(error.message);
  }

  return { error };
}

export async function retrieveUserVotes(
  userId: string
): Promise<Record<number, VoteDirection>> {
  const { data, error } = await supabase
    .from("suggestion_votes")
    .select("suggestion_id, vote_type")
    .eq("user_id", userId);

  if (error || !data) {
    if (error) {
      console.log(error.message);
    }
    return {};
  }

  const votes: Record<number, VoteDirection> = {};
  for (const row of data) {
    if (row.vote_type === 1 || row.vote_type === -1) {
      votes[row.suggestion_id] = row.vote_type;
    }
  }
  return votes;
}

export async function castSuggestionVote(
  suggestionId: number,
  userId: string,
  voteType: VoteDirection
) {
  const { data, error } = await supabase
    .rpc("cast_suggestion_vote", {
      p_suggestion_id: suggestionId,
      p_user_id: userId,
      p_vote_type: voteType,
    })
    .single();

  if (error) {
    console.log(error.message);
  }

  return {
    data: data as CastVoteResult | null,
    error,
  };
}
