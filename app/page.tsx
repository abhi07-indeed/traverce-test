import Image from "next/image";

import { Button } from "@/components/ui/button";

import { LocateFixed } from "lucide-react";
import ComboBox from "@/components/ui/custom/Combobox";
import AppHeader from "@/components/ui/custom/AppHeader";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <div className="flex flex-col flex-1 gap-4 justify-center items-center">
        <Image
          src="/home_filler.png"
          width={300}
          height={300}
          alt="map"
        ></Image>
        <p className="ml-1 text-4xl font-semibold text-center">
          Where do you want to go?
        </p>
        <ComboBox icon={<LocateFixed />} />
        <Button className={"w-full h-15"}>
          <Link href="/navigate">Go</Link>
        </Button>
      </div>
    </>
  );
}
