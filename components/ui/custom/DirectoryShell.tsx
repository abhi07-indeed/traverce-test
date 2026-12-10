"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { MapPinned, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

export function DirectoryShell({
  query,
  onQueryChange,
  searchPlaceholder,
  searchLabel,
  count,
  singularLabel,
  pluralLabel,
  emptyMessage,
  beforeResults,
  children,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  searchPlaceholder: string;
  searchLabel: string;
  count: number;
  singularLabel: string;
  pluralLabel: string;
  emptyMessage: string;
  beforeResults?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4">
      <InputGroup className="h-11">
        <InputGroupInput
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>

      {beforeResults}

      <p className="text-sm text-muted-foreground">
        {count} {count === 1 ? singularLabel : pluralLabel}
      </p>

      {count > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">{children}</div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      )}
    </div>
  );
}

export function GoHereButton({
  destination,
  label = "Go here",
}: {
  destination: string;
  label?: string;
}) {
  return (
    <Button
      size="sm"
      nativeButton={false}
      render={<Link href={`/navigate?to=${encodeURIComponent(destination)}`} />}
    >
      <MapPinned />
      {label}
    </Button>
  );
}
