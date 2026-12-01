"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTrigger,
  SheetClose,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

import { Textarea } from "@/components/ui/textarea";
import { createSuggestion } from "@/app/db/actions";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import React from "react";
import { MenuIcon, CompassIcon, XIcon, PenIcon } from "lucide-react";

export default function NewSuggestionButton() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet>
      <SheetTrigger render={<Button />}>New Suggestion</SheetTrigger>
      <SheetContent
        showCloseButton
        side="bottom"
        className="bg-amber-50 dark:bg-[#121d21]"
      >
        <SheetHeader className="text-left">
          <SheetTitle>Create a Suggestion</SheetTitle>
          <SheetDescription>
            Submit a new suggestion. Suggestions are first approved by mods
            before becoming public.
          </SheetDescription>
        </SheetHeader>

        <ProfileForm setOpen={setOpen}></ProfileForm>

        <SheetFooter />
      </SheetContent>
    </Sheet>
  );
}

function ProfileForm({ setOpen }: { setOpen: any }) {
  const { status, data } = useSession();
  const router = useRouter();

  return (
    <form
      className={cn("grid items-start gap-6 px-4")}
      action={createSuggestion}
    >
      <div className="grid gap-3">
        <Textarea
          id="textarea"
          name="description"
          placeholder="You can find sir in mech block at..."
          maxLength={1024}
          className="border-black"
        />
      </div>
      <Button
        disabled={status !== "authenticated"}
        onClick={() => {
          router.refresh();
          setOpen(false);
        }}
        type="submit"
      >
        Submit
      </Button>
    </form>
  );
}
