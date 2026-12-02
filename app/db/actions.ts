"use server";

import { supabase } from "@/lib/supabase/server";

export async function retrieveSuggestions() {
  const { data, error } = await supabase.from("suggestions").select("*");
  if (error) {
    console.log(error.message);
  }

  return { data, error };
}

export async function insertSuggestion(suggestion: any) {
  const { error } = await supabase.from("suggestions").insert(suggestion);

  if (error) {
    console.log(error);
  }
}
