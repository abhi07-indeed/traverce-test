"use client";

import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ConfirmationDialog from "@/components/ui/custom/ConfirmationDialog";
import { LogInIcon, LogOutIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


export default function UserIconButton() {
  const { data } = useSession();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const profileImage = data?.user?.image;

  return (
    <>
      {data?.user ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button className={"rounded-full p-0"} variant={"outline"} />
            }
          >
            <Avatar size="lg">
              <AvatarImage src={profileImage ?? undefined} />
              <AvatarFallback>
                <Spinner />
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent className={"bg-secondary-foreground"}>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setConfirmSignOut(true)}
            >
              <LogOutIcon />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button
          className={"rounded-full p-0"}
          variant={"outline"}
          onClick={() => signIn()}
        >
          <Avatar size="lg">
            <AvatarFallback>
              <LogInIcon />
            </AvatarFallback>
          </Avatar>
        </Button>
      )}
      <ConfirmationDialog
        open={confirmSignOut}
        onOpenChange={setConfirmSignOut}
        title="Sign out of Traverce?"
        description="You can sign in again whenever you need to."
        confirmLabel="Sign out"
        variant="destructive"
        onConfirm={() => {
          void signOut({ redirectTo: "/" });
        }}
      />
    </>
  );
}
