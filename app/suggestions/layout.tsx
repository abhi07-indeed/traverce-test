import NewSuggestionButton from "@/components/ui/custom/NewSuggestionButton";
import { SessionProvider } from "next-auth/react";

export default function SuggestionsLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <SessionProvider>
        <div className="abosolute bottom-0 right-0">
          <NewSuggestionButton />
        </div>
      </SessionProvider>
    </>
  );
}
