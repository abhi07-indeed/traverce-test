
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import ComboBox from "@/components/ui/custom/Combobox";
import NewSuggestionButton from "@/components/ui/custom/NewSuggestionButton";
import SuggestionCard, { Suggestion } from "@/components/ui/custom/SuggestionCard";
import TestAccordion from "@/components/ui/custom/TestAccordian";
import SliderTest from "@/components/ui/custom/TestSlider";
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
