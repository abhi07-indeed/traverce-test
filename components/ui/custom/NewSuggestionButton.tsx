"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

import { Textarea } from "@/components/ui/textarea";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import React from "react";
import TagsSelector from "./TagsSelector";
import { Label } from "../label";
import { createSuggestion } from "@/app/suggestions/actions";

export default function NewSuggestionButton() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet modal>
      <SheetTrigger render={<Button />}>New Suggestion</SheetTrigger>
      <SheetContent
        showCloseButton
        side="bottom"
        className="bg-amber-50 dark:bg-[#121d21]"
      >
        <SheetHeader>
          <SheetTitle className={"text-center"}>Create a Suggestion</SheetTitle>
          <SheetDescription>
            Submit a new suggestion. Suggestions are first approved by mods
            before becoming public.
          </SheetDescription>
        </SheetHeader>
        <ProfileForm setOpen={setOpen} />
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
      <div className="flex flex-col gap-3 w-full">
        <Label>Description</Label>
        <Textarea
          id="textarea"
          name="description"
          placeholder="Enter your description here"
          maxLength={1024}
          className="border-black bg-white"
        />
        <Label>Tags</Label>
        <TagsSelector name="tags" />
      </div>
      <Button
        disabled={status !== "authenticated"}
        onClick={() => {
          setOpen(false);
          router.refresh();
        }}
        type="submit"
      >
        Submit
      </Button>
    </form>
  );
}
