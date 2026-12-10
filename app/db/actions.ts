import "server-only";
import { supabase } from "@/lib/supabase/server";
import type {
  CastVoteResult,
  NewSuggestion,
  VoteDirection,
} from "./types";

export async function retrieveSuggestions() {
  const { data, error } = await supabase
    .from("suggestions")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data ?? [];
}

export async function retrieveUserSuggestions(userId: string) {
  const { data, error } = await supabase
    .from("suggestions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data ?? [];
}

export async function insertSuggestion(suggestion: NewSuggestion) {
  const { error } = await supabase.from("suggestions").insert(suggestion);

  return { error };
}

export async function retrieveUserVotes(
  userId: string
): Promise<Record<number, VoteDirection>> {
  const { data, error } = await supabase
    .from("suggestion_votes")
    .select("suggestion_id, vote_type")
    .eq("user_id", userId);

  if (error) throw error;

  const votes: Record<number, VoteDirection> = {};
  for (const row of data ?? []) {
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

  return {
    data: data as CastVoteResult | null,
    error,
  };
}
