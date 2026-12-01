"use server";

import { auth } from "@/auth";
import { insertSuggestion } from "../db/actions";

export async function createSuggestion(formData: FormData) {
  const description = formData.get("description");
  const tags = formData.getAll("tags");

  console.log(description);
  console.log(tags);

  const session = await auth();

  if (session == null) {
    return;
  }

  const newSuggestion = {
    username: session.user?.name,
    user_profile: session.user?.image,
    description: description,
    upvotes: 0,
    downvotes: 0,
    tags: tags,
    status: "pending",
  };

  await insertSuggestion(newSuggestion);
}
