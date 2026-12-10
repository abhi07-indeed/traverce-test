"use client";

import { useState, type ReactNode } from "react";
import ItemTile from "./ItemTile";
import Image from "next/image";
import { useSession } from "next-auth/react";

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
  Building,
  Scroll,
  UserRound,
  Compass,
  UserRoundShield
} from "lucide-react";

type DrawerItem = {
  icon: ReactNode;
  title: string;
  description: string;
  redirectTo: string;
  variant?: "default" | "destructive";
};

const itemTiles: DrawerItem[] = [
  {
    icon: <Compass />,
    title: "Navigate",
    description: "Traverse the campus effortlessly",
    redirectTo: "/navigate",
  },
  {
    icon: <UserRound />,
    title: "Faculty",
    description: "Find cabin details & available timings",
    redirectTo: "/faculty",
  },
  {
    icon: <Building />,
    title: "Offices",
    description: "Find office details & timings",
    redirectTo: "/offices",
  },
  {
    icon: <Scroll />,
    title: "Suggestions",
    description: "Explore user suggestions or submit your own",
    redirectTo: "/suggestions",
  },
  {
    icon: <UserRoundShield />,
    title: "Admin",
    description: "Administrator panel",
    redirectTo: "/admin-dashboard",
    variant: "destructive",
  },
];

export default function AppDrawer() {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const role = session?.user.role;
  const visibleTiles = itemTiles
    .filter(
      (item) =>
        item.title !== "Admin" || role === "admin" || role === "moderator"
    )
    .map((item) =>
      item.title === "Admin" && role === "moderator"
        ? { ...item, title: "Moderator", description: "Moderator panel" }
        : item
    );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button size={"icon"} />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent showCloseButton={false} side="left" className="gap-0">
        <SheetHeader className="items-center gap-4">
          <Image
            src="/traverce_logo.png"
            width={96}
            height={96}
            alt="logo"
          ></Image>
          <p className="text-2xl p-0 font-medium">Traverce</p>
          <Separator/>
        </SheetHeader>

        <div className="px-4 gap-4 flex flex-col">
          {visibleTiles.map((item) => (
            <ItemTile
              key={item.title}
              item={item}
              redirectTo={item.redirectTo}
              onNavigate={() => setOpen(false)}
            />
          ))}
        </div>

        <SheetFooter>
          <ToggleThemeButton />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
