import SuggestionCard from "../test-ui/_components/SuggestionCard";

import { Suspense } from "react";
import { retrieveSuggestions } from "../db/actions";
import { Spinner } from "@/components/ui/spinner";
import AddSuggestionButton from "../test-ui/_components/AddSuggestionButton";
import { SessionProvider } from "next-auth/react";
import NewSuggestionButton from "../test-ui/_components/NewSuggestionButton";

export default async function Suggestions() {
  const { data, error } = await retrieveSuggestions();

  if (error) {
    return <h1 className="text-red-500 font-bold">Error: {error.message}</h1>;
  }

  return (
    <div className="flex flex-col gap-3 pl-2 pr-2">
      <SessionProvider>
        <NewSuggestionButton />
      </SessionProvider>
      <Suspense fallback={<Spinner />}>
        <div className="flex flex-col gap-3">
          {data!.map((suggestion) => {
            return (
              <SuggestionCard key={suggestion.id} suggestion={suggestion} />
            );
          })}
        </div>
      </Suspense>
    </div>
  );
}
