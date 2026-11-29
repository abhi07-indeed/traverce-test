import AppDrawer from "./AppDrawer";
import Link from "next/link";
import UserIconButton from "./UserIconButton";

import { Label } from "@/components/ui/label";
import { SessionProvider } from "next-auth/react";
import { cn } from "cn";

export default function AppHeader({ className } : React.ComponentProps<"div">) {
  return (
    <div className={cn("flex items-center justify-between pl-2 pr-2", className)}>
      <div className="flex gap-2">
        <AppDrawer />
      </div>
      <Label className="text-3xl cursor-move">
        <Link href={"/"}>Traverce</Link>
      </Label>
      <SessionProvider>
        <UserIconButton />
      </SessionProvider>
    </div>
  );
}
