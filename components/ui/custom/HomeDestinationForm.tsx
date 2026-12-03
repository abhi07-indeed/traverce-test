"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LocateFixed } from "lucide-react";

import { Button } from "@/components/ui/button";
import ComboBox from "@/components/ui/custom/Combobox";

export default function HomeDestinationForm() {
  const router = useRouter();
  const [destination, setDestination] = useState<string | null>(null);

  const handleGo = () => {
    if (destination) {
      router.push(`/navigate?to=${encodeURIComponent(destination)}`);
      return;
    }
    router.push("/navigate");
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <ComboBox
        icon={<LocateFixed />}
        value={destination}
        onValueChange={setDestination}
        ariaLabel="Destination"
      />
      <Button type="button" className="h-15 w-full" onClick={handleGo}>
        Go
      </Button>
    </div>
  );
}
