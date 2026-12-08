import NewSuggestionButton from "@/components/ui/custom/NewSuggestionButton";
import { SessionProvider } from "next-auth/react";

export default function SuggestionsLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-24"
        style={{ background: "linear-gradient(to top, var(--background), transparent)" }}
      />
      <SessionProvider>
        <NewSuggestionButton />
      </SessionProvider>
    </>
  );
}
