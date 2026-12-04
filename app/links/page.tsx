import Link from "next/link";

import { Button } from "@/components/ui/button";
import { LocateFixed } from "lucide-react";
import ComboBox from "@/components/ui/custom/Combobox";

export default function Home() {
  return (
    <>
      <div className="flex flex-col flex-1 gap-4 align-middle justify-center items-center p-4">
        <ComboBox icon={<LocateFixed />} />
        <Button className={"w-full h-15"}>Go</Button>

        <Link href="/alt-ui">New UI Test</Link>
        <Link href="/test-auth">Auth Test</Link>
        <Link href="/test-ui">Testing Components</Link>
        <Link href="/suggestions">Suggestions</Link>
      </div>
    </>
  );
}
