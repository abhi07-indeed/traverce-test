"use server";

import { supabase } from "@/lib/supabase/server";

export async function retrieveSuggestions() {
  const { data, error } = await supabase.from("suggestions").select("*");
  if (error) {
    console.log(error.message);
  }

  return { data, error };
}

export async function createSuggestion(suggestion: any) {
    console.log(suggestion);
    const {data, error} = await supabase
    .from("suggestions")
    .insert({
    //   user_id: suggestion.user.id,
      username: suggestion.user.name,
      user_profile: suggestion.user.image,
      description: suggestion.description,
      upvotes: suggestion.upvotes,
      downvotes: suggestion.downvotes,
      tags: suggestion.tags,
      status: suggestion.status,
    });

    console.log(error);
}
