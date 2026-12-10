"use client";

import { useState } from "react";
import { Mail, Phone } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import type {
  BMSCE_MAIN_CONTACT,
  OfficeCategory,
  OfficeInfo,
} from "@/lib/data/offices";

const CATEGORY_LABELS: Record<OfficeCategory, string> = {
  executive_admin: "Executive & Admin",
  academic_admissions_exam: "Academics & Exams",
  placement_research_it: "Placement, R&D & IT",
  campus_facilities: "Campus Facilities",
  academic_department: "Department",
};

function uniqueStrings(values: Array<string | undefined>): string[] {
  return [...new Set(values.filter((value): value is string => Boolean(value)))];
}

function searchableText(office: OfficeInfo) {
  return [
    office.name,
    CATEGORY_LABELS[office.category],
    office.location,
    office.head?.name,
    office.head?.role,
    office.head?.email,
    office.head?.phone,
    office.head?.extension,
    office.notes,
    ...office.emails,
    ...office.phones,
    ...office.extensions,
    ...(office.mapDestinations ?? []).map(({ label }) => label),
    ...(office.staff ?? []).flatMap((member) => [
      member.name,
      member.role,
      member.email,
      member.phone,
      member.extension,
    ]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export default function OfficeDirectory({
  offices,
  mainContact,
}: {
  offices: OfficeInfo[];
  mainContact: typeof BMSCE_MAIN_CONTACT;
}) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const filteredOffices = offices.filter((office) =>
    searchableText(office).includes(search),
  );

  const mainContactAccordion = (
    <Accordion>
      <AccordionItem value="main-contact">
        <AccordionTrigger className="text-sm">
          {mainContact.institution} — Switchboard & Main Contact
        </AccordionTrigger>
        <AccordionContent className="space-y-2 text-foreground">
          <p className="text-muted-foreground">{mainContact.address}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {mainContact.switchboard.map((phone) => (
              <a key={phone} href={`tel:${phone}`}>
                {phone}
              </a>
            ))}
            <a href={`mailto:${mainContact.email}`}>{mainContact.email}</a>
            <span className="text-muted-foreground">
              Fax: {mainContact.fax}
            </span>
            <a
              href={mainContact.website}
              target="_blank"
              rel="noreferrer"
            >
              Website
            </a>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );

  return (
    <DirectoryShell
      query={query}
      onQueryChange={setQuery}
      searchPlaceholder="Search offices, departments, or staff"
      searchLabel="Search offices"
      count={filteredOffices.length}
      singularLabel="office"
      pluralLabel="offices"
      emptyMessage="No offices match your search."
      beforeResults={mainContactAccordion}
    >
      {filteredOffices.map((office) => {
        const emails = uniqueStrings([...office.emails, office.head?.email]);
        const phones = uniqueStrings([...office.phones, office.head?.phone]);
        const extensions = uniqueStrings([
          ...office.extensions,
          office.head?.extension,
        ]);

        return (
          <Card key={office.id}>
            <CardHeader>
              <CardTitle>{office.name}</CardTitle>
              {office.location && (
                <CardDescription>{office.location}</CardDescription>
              )}
              <CardAction>
                <Badge variant="outline">
                  {CATEGORY_LABELS[office.category]}
                </Badge>
              </CardAction>
            </CardHeader>

            <CardContent className="flex-1 space-y-3">
              {office.head && (
                <div>
                  <p className="font-medium">{office.head.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {office.head.role}
                  </p>
                </div>
              )}

              {office.notes && (
                <p className="text-xs text-muted-foreground">{office.notes}</p>
              )}

              {(emails.length > 0 ||
                phones.length > 0 ||
                extensions.length > 0) && (
                <div className="space-y-1 text-sm">
                  {emails.map((email) => (
                    <a
                      key={email}
                      className="flex items-center gap-1.5 break-all underline underline-offset-2"
                      href={`mailto:${email}`}
                    >
                      <Mail className="size-3.5 shrink-0 text-muted-foreground" />
                      {email}
                    </a>
                  ))}
                  {phones.map((phone) => (
                    <a
                      key={phone}
                      className="flex items-center gap-1.5 underline underline-offset-2"
                      href={`tel:${phone}`}
                    >
                      <Phone className="size-3.5 shrink-0 text-muted-foreground" />
                      {phone}
                    </a>
                  ))}
                  {extensions.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Ext. {extensions.join(", ")}
                    </p>
                  )}
                </div>
              )}

              {office.staff && office.staff.length > 0 && (
                <Accordion>
                  <AccordionItem value={`${office.id}-staff`} className="shadow-none">
                    <AccordionTrigger className="px-3 py-2 text-xs">
                      Staff ({office.staff.length})
                    </AccordionTrigger>
                    <AccordionContent className="px-3 pb-3">
                      <ul className="space-y-2 text-xs text-foreground">
                        {office.staff.map((member, index) => (
                          <li key={`${member.name}-${index}`}>
                            <span className="font-medium">{member.name}</span>
                            <span className="text-muted-foreground">
                              {" "}
                              — {member.role}
                            </span>
                            {member.email && (
                              <a
                                className="block break-all"
                                href={`mailto:${member.email}`}
                              >
                                {member.email}
                              </a>
                            )}
                            {(member.phone || member.extension) && (
                              <span className="block text-muted-foreground">
                                {[
                                  member.phone,
                                  member.extension && `Ext. ${member.extension}`,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
            </CardContent>

            {office.mapDestinations && (
              <CardFooter className="flex flex-wrap gap-2">
                {office.mapDestinations.map(({ label, destination }) => (
                  <GoHereButton
                    key={destination}
                    destination={destination}
                    label={`Go here · ${label}`}
                  />
                ))}
              </CardFooter>
            )}
          </Card>
        );
      })}
    </DirectoryShell>
  );
}
