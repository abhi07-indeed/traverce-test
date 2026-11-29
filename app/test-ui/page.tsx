import Alert from "./_components/TestAlert";
import ComboBox from "./_components/Combobox";
import SliderTest from "./_components/TestSlider";
import SuggestionCard, { Suggestion } from "./_components/SuggestionCard";
import TestAccordion from "./_components/TestAccordian";

import { Card, CardContent } from "@/components/ui/card";
import NewSuggestionButton from "./_components/NewSuggestionButton";
import { SessionProvider } from "next-auth/react";

export default function UITestPage() {
  const testsuggestion: Suggestion = {
    id: 0,
    username: "Test User",
    user_profile: "https://github.com/techibuzz.png",
    description:
      "Ravikumar's Cabin is in Mech Block 4th floor. Available from 10:00AM to 02:00PM.",
    upvotes: 0,
    downvotes: 2,
    tags: ["Timing", "Faculty"],
    created_at: new Date(),
    status: "approved",
  };

  return (
    <>
      <SliderTest />
      <ComboBox icon={undefined} />
      <Alert />
      <TestAccordion />

      <SuggestionCard suggestion={testsuggestion} />

      <Card className="mb-10">
        <CardContent>
          <iframe
            height="450"
            className="border-0 w-full"
            loading="lazy"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            src="https://www.openstreetmap.org/export/embed.html?bbox=-97.470703125,33.11915022676886,-96.591796875,32.56533316084102&layer=mapnik&marker=32.74553345603638,-96.80512635678575"
          ></iframe>
        </CardContent>
      </Card>

      <SessionProvider>
        <NewSuggestionButton />
      </SessionProvider>
    </>
  );
}
