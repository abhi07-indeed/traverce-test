"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createSuggestion } from "@/app/db/actions";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import React from "react";

export default function NewSuggestionButton() {
  const [open, setOpen] = React.useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button>New Suggestion</Button>
      </DrawerTrigger>
      <DrawerContent className="bg-amber-50 dark:bg-[#121d21]">
        <DrawerHeader className="text-left">
          <DrawerTitle>Create a Suggestion</DrawerTitle>
          <DrawerDescription>
            Submit a new suggestion. Suggestions are first approved by mods
            before becoming public.
          </DrawerDescription>
        </DrawerHeader>
        <ProfileForm setOpen={setOpen} />
        <DrawerFooter className="pt-2">
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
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
        <Label htmlFor="textarea">Suggestion Description</Label>
        <Textarea
          id="textarea"
          name="description"
          placeholder="You can find sir in mech block at..."
          maxLength={1024}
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
