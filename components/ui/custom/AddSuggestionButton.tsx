"use client";

import { createSuggestion } from "@/app/db/actions";
import { Button } from "@/components/ui/button";
import { Session } from "next-auth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

function submitSuggestion(data: Session) {
  const newSuggestion = {
    user: data?.user,
    description: "Something something",
    upvotes: 45,
    downvotes: 5,
    tags: ["Sometihing", "Tesging"],
    status: "approved",
  };

  // createSuggestion(newSuggestion);
}

export default function AddSuggestionButton() {
  const { data, status } = useSession();

  const router = useRouter();

  return (
    <Button
      disabled={status !== "authenticated"}
      onClick={() => {
        submitSuggestion(data!);
        router.refresh();
      }}
    >
      New Suggestion
    </Button>
  );
}
