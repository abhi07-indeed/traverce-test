import AppDrawer from "./AppDrawer";
import Link from "next/link";
import UserIconButton from "./UserIconButton";
import Image from "next/image";

import { Label } from "@/components/ui/label";
import { SessionProvider } from "next-auth/react";
import { cn } from "cn";

export default function AppHeader({ className }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-row items-center justify-between w-full bg-accent", className)}
    >
      <div className="flex gap-2">
        <AppDrawer />
      </div>
      <Label className="text-3xl cursor-move">
        <Image
          src="/traverce_logo.png"
          width={32}
          height={32}
          alt="logo"
        ></Image>
        <Link href={"/"}>Traverce</Link>
      </Label>
      <SessionProvider>
        <UserIconButton />
      </SessionProvider>
    </div>
  );
}
