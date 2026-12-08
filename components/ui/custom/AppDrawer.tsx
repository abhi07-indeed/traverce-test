import ItemTile from "./ItemTile";
import Image from "next/image";

import ToggleThemeButton from "./ToggleThemeButton";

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
  BuildingIcon,
  ScrollIcon,
  UserRoundIcon,
  CompassIcon
} from "lucide-react";

const itemTiles = [
  {
    icon: <CompassIcon />,
    title: "Navigate",
    description: "Traverse the campus effortlessly (false)",
    redirectTo: "/navigate",
  },
  {
    icon: <UserRoundIcon />,
    title: "Faculty",
    description: "Find cabin details & available timings",
    redirectTo: "/",
  },
  {
    icon: <BuildingIcon />,
    title: "Offices",
    description: "Find office details & timings",
    redirectTo: "/",
  },
  {
    icon: <ScrollIcon />,
    title: "Suggestions",
    description: "Explore user suggestions or submit your own",
    redirectTo: "/suggestions",
  },
];

export default async function AppDrawer() {
  return (
    <Sheet>
      <SheetTrigger render={<Button size={"icon"} />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent
        showCloseButton={false}
        side="left"
        // className="bg-amber-50 dark:bg-[#121d21]"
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
