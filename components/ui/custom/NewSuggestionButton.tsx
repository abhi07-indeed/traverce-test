"use client";

import { Button } from "@/components/ui/button";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

import { Textarea } from "@/components/ui/textarea";
import { useSession } from "next-auth/react";

import React from "react";
import { Label } from "../label";
import { createSuggestion } from "@/app/suggestions/actions";
import { Plus } from "lucide-react";

const tags = ["Faculty", "Cabin", "Time", "Office", "General"] as const;

export default function NewSuggestionButton() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet modal open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit"
          >
            <Plus aria-hidden="true" />
            New Suggestion
          </Button>
        }
      />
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
      </SheetContent>
    </Sheet>
  );
}

function ProfileForm({
  setOpen,
}: {
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { status } = useSession();
  const [isPending, startTransition] = React.useTransition();
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await createSuggestion(formData);
      if (result.error) {
        setErrorMessage(result.error);
        return;
      }
      setOpen(false);
    });
  }

  return (
    <form className="grid items-start gap-6 px-4 mb-10" action={handleSubmit}>
      <div className="flex flex-col gap-3 w-full">
        <Label>Description</Label>
        <Textarea
          id="textarea"
          name="description"
          placeholder="Enter your description here"
          maxLength={1024}
          className="border-border bg-white text-black dark:bg-[#1a282d] dark:text-foreground"
          required
          minLength={20}
        />
        <Label>Tags</Label>
        <TagsSelector name="tags" />
        {errorMessage && (
          <p className="text-sm text-destructive">{errorMessage}</p>
        )}
      </div>
      <Button disabled={status !== "authenticated" || isPending} type="submit">
        {isPending ? "Submitting..." : "Submit"}
      </Button>
    </form>
  );
}

function TagsSelector({ name }: { name: string }) {
  const anchor = useComboboxAnchor();

  return (
    <Combobox
      multiple
      autoHighlight
      items={tags}
      defaultValue={[tags[0]]}
      name={name}
      required
    >
      <ComboboxChips ref={anchor} className="w-full">
        <ComboboxValue>
          {(values) => (
            <React.Fragment>
              {values.map((value: string) => (
                <ComboboxChip key={value}>{value}</ComboboxChip>
              ))}
              <ComboboxChipsInput />
            </React.Fragment>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent
        anchor={anchor}
        className="bg-amber-50 dark:bg-[#121d21]"
      >
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
