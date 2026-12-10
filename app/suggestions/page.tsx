import { auth } from "@/auth";
import {
  retrieveSuggestions,
  retrieveUserSuggestions,
  retrieveUserVotes,
} from "../db/actions";
import SuggestionList from "@/components/ui/custom/SuggestionList";

export default async function Suggestions() {
  const [session, suggestions] = await Promise.all([
    auth(),
    retrieveSuggestions(),
  ]);

  const userId = session?.user?.id;
  const [userVotes, mySuggestions] = userId
    ? await Promise.all([
        retrieveUserVotes(userId),
        retrieveUserSuggestions(userId),
      ])
    : [{}, []];

  return (
    <div className="flex flex-col gap-3 w-full max-w-2xl mx-auto">
      <SuggestionList
        suggestions={suggestions}
        mySuggestions={mySuggestions}
        userVotes={userVotes}
        isAuthenticated={Boolean(userId)}
        currentUserId={userId ?? null}
      />
      <div className="mb-14"></div>
    </div>
  );
}
