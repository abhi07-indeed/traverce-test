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
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

import { Textarea } from "@/components/ui/textarea";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import React from "react";
import { Label } from "../label";
import { createSuggestion } from "@/app/suggestions/actions";
import { signIn } from "next-auth/react";
import ConfirmationDialog from "@/components/ui/custom/ConfirmationDialog";
import { Plus } from "lucide-react";
import SuggestionTagIcon from "@/components/ui/custom/SuggestionTagIcon";
import { suggestionTags } from "@/lib/suggestion-tags";

export default function NewSuggestionButton() {
  const [open, setOpen] = React.useState(false);
  const [confirmSignIn, setConfirmSignIn] = React.useState(false);
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  function openSuggestionForm() {
    if (status === "loading") return;
    if (!isAuthenticated) {
      setConfirmSignIn(true);
      return;
    }
    setOpen(true);
  }

  return (
    <Sheet modal open={open} onOpenChange={setOpen}>
      <Button
        className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit"
        disabled={status === "loading"}
        onClick={openSuggestionForm}
      >
        <Plus aria-hidden="true" />
        New Suggestion
      </Button>
      <SheetContent
        showCloseButton
        side="bottom"
        className="gap-3 bg-amber-50 dark:bg-[#121d21]"
      >
        <SheetHeader className="pb-0">
          <SheetTitle className="text-center font-sans">
            New Suggestion
          </SheetTitle>
          <SheetDescription className="text-center">
            Submit a new suggestion. Suggestions are first approved by
            moderators before becoming public.
          </SheetDescription>
        </SheetHeader>
        <ProfileForm
          setOpen={setOpen}
          isAuthenticated={isAuthenticated}
          onRequireSignIn={() => setConfirmSignIn(true)}
        />
        <div className="mb-4" />
      </SheetContent>
      <ConfirmationDialog
        open={confirmSignIn}
        onOpenChange={setConfirmSignIn}
        title="Sign in to submit a suggestion"
        description="You need to be signed in to submit suggestions of your own"
        confirmLabel="Continue to sign in"
        onConfirm={() => {
          const redirectTo = window.location.pathname + window.location.search;
          void signIn(undefined, { redirectTo });
        }}
      />
    </Sheet>
  );
}

function ProfileForm({
  setOpen,
  isAuthenticated,
  onRequireSignIn,
}: {
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isAuthenticated: boolean;
  onRequireSignIn: () => void;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }

    setErrorMessage(null);
    startTransition(async () => {
      const result = await createSuggestion(formData);
      if (result.error) {
        setErrorMessage(result.error);
        toast.error(result.error);
        return;
      }
      toast.success("Suggestion submitted.");
      setOpen(false);
    });
  }

  return (
    <form className="grid items-start gap-4 px-4" action={handleSubmit}>
      <div className="flex w-full flex-col gap-2">
        <Label htmlFor="textarea" className="font-sans">
          Description
        </Label>
        <Textarea
          id="textarea"
          name="description"
          placeholder="Enter your description here"
          maxLength={1024}
          required
          minLength={20}
        />
        <Label className="font-sans">Tags</Label>
        <TagsSelector name="tags" />
        {errorMessage && (
          <p className="text-sm text-destructive">{errorMessage}</p>
        )}
      </div>
      <Button disabled={isPending} type="submit">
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
      items={suggestionTags}
      defaultValue={[suggestionTags[0]]}
      name={name}
      required
    >
      <ComboboxChips ref={anchor}>
        <ComboboxValue>
          {(values) => (
            <>
              {values.map((value: string) => (
                <ComboboxChip key={value}>
                  <SuggestionTagIcon tag={value} />
                  {value}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item} value={item}>
              <SuggestionTagIcon tag={item} />
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
