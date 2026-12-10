"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DirectoryShell,
  GoHereButton,
} from "@/components/ui/custom/DirectoryShell";
import type { FacultyCabin } from "@/lib/data/faculty";

export default function FacultyDirectory({
  cabins,
}: {
  cabins: FacultyCabin[];
}) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const filteredCabins = cabins.filter((cabin) =>
    [cabin.room, cabin.floor, ...cabin.professors, cabin.designation]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search),
  );

  return (
    <DirectoryShell
      query={query}
      onQueryChange={setQuery}
      searchPlaceholder="Search faculty, cabin, or floor"
      searchLabel="Search faculty cabins"
      count={filteredCabins.length}
      singularLabel="cabin"
      pluralLabel="cabins"
      emptyMessage="No faculty cabins match your search."
    >
      {filteredCabins.map((cabin) => {
        const meta = [
          cabin.floor !== null ? `Floor ${cabin.floor}` : "Floor to be updated",
          cabin.designation ?? null,
        ]
          .filter(Boolean)
          .join(" · ");

        return (
          <Card key={`${cabin.floor ?? "unknown"}-${cabin.room}`}>
            <CardHeader>
              <CardTitle>{cabin.room}</CardTitle>
              {meta && <CardDescription>{meta}</CardDescription>}
              <CardAction>
                <Badge variant="outline">
                  {cabin.professors.length} faculty
                </Badge>
              </CardAction>
            </CardHeader>

            {cabin.professors.length > 0 && (
              <CardContent className="flex-1">
                <ul className="space-y-1 text-sm">
                  {cabin.professors.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </CardContent>
            )}

            {cabin.destination && (
              <CardFooter>
                <GoHereButton
                  destination={cabin.destination}
                  label={
                    cabin.destinationLabel
                      ? `Go here · ${cabin.destinationLabel}`
                      : "Go here"
                  }
                />
              </CardFooter>
            )}
          </Card>
        );
      })}
    </DirectoryShell>
  );
}
