import { Suspense } from "react";
import { retrieveSuggestions } from "../db/actions";
import { Spinner } from "@/components/ui/spinner";
import { SessionProvider } from "next-auth/react";
import NewSuggestionButton from "@/components/ui/custom/NewSuggestionButton";
import SuggestionCard from "@/components/ui/custom/SuggestionCard";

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
