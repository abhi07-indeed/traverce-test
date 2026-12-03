import Image from "next/image";

import HomeDestinationForm from "@/components/ui/custom/HomeDestinationForm";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <Image
        src="/home_filler.png"
        width={300}
        height={300}
        alt="map"
        priority
      />
      <p className="ml-1 text-center text-4xl font-semibold">
        Where do you want to go?
      </p>
      <HomeDestinationForm />
    </div>
  );
}
