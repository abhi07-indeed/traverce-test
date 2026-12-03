import { Button } from "@/components/ui/button";
import ComboBox from "@/components/ui/custom/Combobox";
import { Locate, LocateFixed } from "lucide-react";
import Link from "next/link";

export default function NavigationPage() {
  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto gap-4 justify-center items-center">
      <p className="text-4xl font-semibold text-center">
        Where do you want to go?
      </p>
      <ComboBox icon={<Locate />} />
      <ComboBox icon={<LocateFixed />} />
      <Button
        render={<Link href="/navigate" />}
        nativeButton={false}
        className="w-full h-15"
      >
        Go
      </Button>
    </div>
  );
}
