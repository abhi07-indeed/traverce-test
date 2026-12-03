import { Suspense } from "react";
import { auth } from "@/auth";
import { retrieveSuggestions, retrieveUserVotes } from "../db/actions";
import { Spinner } from "@/components/ui/spinner";
import { SessionProvider } from "next-auth/react";
import NewSuggestionButton from "@/components/ui/custom/NewSuggestionButton";
import SuggestionCard from "@/components/ui/custom/SuggestionCard";

export default async function Suggestions() {
  const [session, { data, error }] = await Promise.all([
    auth(),
    retrieveSuggestions(),
  ]);

  if (error) {
    return <h1 className="text-red-500 font-bold">Error: {error.message}</h1>;
  }

  const userId = session?.user?.id;
  const userVotes = userId ? await retrieveUserVotes(userId) : {};

  return (
    <div className="flex flex-col gap-3 w-full max-w-2xl mx-auto">
      <SessionProvider>
        <NewSuggestionButton />
      </SessionProvider>
      <Suspense fallback={<Spinner />}>
        <div className="flex flex-col gap-3">
          {data!.map((suggestion) => {
            return (
              <SuggestionCard
                key={suggestion.id}
                suggestion={suggestion}
                userVote={userVotes[suggestion.id] ?? 0}
                isAuthenticated={Boolean(userId)}
              />
            );
          })}
        </div>
      </Suspense>
    </div>
  );
}
