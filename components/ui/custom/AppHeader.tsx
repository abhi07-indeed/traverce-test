import AppDrawer from "./AppDrawer";
import Link from "next/link";
import UserIconButton from "./UserIconButton";
import Image from "next/image";

import { SessionProvider } from "next-auth/react";
import { cn } from "@/lib/utils";

export default function AppHeader({ className }: React.ComponentProps<"div">) {
  return (
    <SessionProvider>
      <div
        className={cn(
          "grid grid-cols-[1fr_auto_1fr] items-center w-full bg-background",
          className,
        )}
      >
        <div className="flex items-center justify-start gap-2">
          <AppDrawer />
        </div>
        <Link
          href="/"
          className="flex items-center justify-center gap-2 font-head text-2xl sm:text-3xl font-medium whitespace-nowrap"
        >
          <Image src="/traverce_logo.png" width={32} height={32} alt="logo" />
          <span>Traverce</span>
        </Link>
        <div className="flex items-center justify-end">
          <UserIconButton />
        </div>
      </div>
    </SessionProvider>
  );
}
