import ItemTile from "./ItemTile";
import Image from "next/image";

import ToggleThemeButton from "./ToggleThemeButton";

import { auth } from "@/auth";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  MenuIcon,
  CompassIcon,
  BuildingIcon,
  ScrollIcon,
  UserRoundIcon,
} from "lucide-react";

const itemTiles = [
  {
    icon: <UserRoundIcon />,
    title: "Faculty",
    description: "Find cabin and other details",
    redirectTo: "/",
  },
  {
    icon: <BuildingIcon />,
    title: "Offices",
    description: "Find offices and their timings",
    redirectTo: "/",
  },
  {
    icon: <ScrollIcon />,
    title: "Suggestions",
    description: "Explore suggestions or submit your own",
    redirectTo: "/suggestions",
  },
];

export default async function AppDrawer() {
  const session = await auth();

  return (
    <Sheet>
      <SheetTrigger render={<Button size={"icon"} />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent
        showCloseButton={false}
        side="left"
        className="bg-amber-50 dark:bg-[#121d21]"
      >
        <SheetHeader className="items-center gap-4">
          <Image
            src="/traverce_logo.png"
            width={128}
            height={128}
            alt="logo"
          ></Image>
          <Separator></Separator>
        </SheetHeader>

        <div className="px-4 gap-2 flex flex-col">
          {itemTiles.map((item) => {
            return (
              <ItemTile
                key={item.title}
                item={item}
                redirectTo={item.redirectTo}
              />
            );
          })}
        </div>

        <SheetFooter>
          <ToggleThemeButton />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
