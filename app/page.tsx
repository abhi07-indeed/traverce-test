import Image from "next/image";

import { Button } from "@/components/ui/button";

import { LocateFixed } from "lucide-react";
import ComboBox from "@/components/ui/custom/Combobox";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto gap-4 justify-center items-center">
      <Image src="/home_filler.png" width={300} height={300} alt="map" />
      <p className="text-4xl font-semibold text-center">
        Where do you want to go?
      </p>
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
