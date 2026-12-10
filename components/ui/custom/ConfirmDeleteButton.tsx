"use client";

import { useRef, useState, useTransition, type ComponentProps } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ConfirmationDialog from "@/components/ui/custom/ConfirmationDialog";
import { cn } from "@/lib/utils";

export default function ConfirmDeleteButton({
  action,
  fields,
  title,
  description,
  label,
  size = "icon-xs",
  className,
  ariaLabel = "Delete",
}: {
  action: (formData: FormData) => Promise<void | { error?: string | null }>;
  fields: Record<string, string | number>;
  title: string;
  description: string;
  label?: string;
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={(formData) => {
        setErrorMessage(null);
        startTransition(async () => {
          const result = await action(formData);
          if (result && result.error) {
            setErrorMessage(result.error);
          }
        });
      }}
      className={cn("inline-flex flex-col items-end gap-1", className)}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Button
        type="button"
        variant="destructive"
        size={size}
        disabled={isPending}
        aria-label={label ? undefined : ariaLabel}
        onClick={() => setOpen(true)}
        className={cn(label && "w-full sm:w-auto")}
      >
        <Trash2 />
        {label}
      </Button>
      {errorMessage && (
        <p className="text-xs text-destructive">{errorMessage}</p>
      )}
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => formRef.current?.requestSubmit()}
      />
    </form>
  );
}
