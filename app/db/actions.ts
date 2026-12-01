"use server";

import { supabase } from "@/lib/supabase/server";

export async function retrieveSuggestions() {
  const { data, error } = await supabase.from("suggestions").select("*");
  if (error) {
    console.log(error.message);
  }

  return { data, error };
}

// export async function createSuggestion(formData: FormData) {
//   const description = formData.get("description");
//   console.log(description);

//   const { data, error } = await supabase.from("suggestions").insert({
//     username: "Test User",
//     user_profile: "https://github.com/techibuzz.png",
//     description: description,
//     upvotes: 0,
//     downvotes: 0,
//     tags: [],
//     status: "pending",
//   });
// }

export async function insertSuggestion(suggestion: any) {
  const { error } = await supabase.from("suggestions").insert(suggestion);

  if (error) {
    console.log(error);
  }
}
