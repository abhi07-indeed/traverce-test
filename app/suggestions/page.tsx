import { auth } from "@/auth";
import { retrieveSuggestions, retrieveUserVotes } from "../db/actions";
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
      <div className="flex flex-col gap-3">
        {data!.map((suggestion) => (
          <SuggestionCard
            key={suggestion.id}
            suggestion={suggestion}
            userVote={userVotes[suggestion.id] ?? 0}
            isAuthenticated={Boolean(userId)}
          />
        ))}
      </div>
      <div className="mb-14"></div>
    </div>
  );
}
