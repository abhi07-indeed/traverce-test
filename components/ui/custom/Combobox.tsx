"use client";

import { ReactNode, useMemo } from "react";

import { InputGroupAddon } from "@/components/ui/input-group";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { PLACE_GROUPS } from "@/lib/maps/floors";
import { cn } from "@/lib/utils";

export type ComboBoxOption = {
  value: string;
  label: string;
  keywords?: string;
};

export type ComboBoxInputGroup = {
  value: string;
  items: readonly (string | ComboBoxOption)[];
};

type NormalizedOption = {
  value: string;
  label: string;
  keywords: string;
};

type NormalizedGroup = {
  value: string;
  items: NormalizedOption[];
};

function stripNonAlnum(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function normalizeGroups(
  groups: readonly ComboBoxInputGroup[],
): NormalizedGroup[] {
  return groups.map((group) => ({
    value: group.value,
    items: group.items.map((item) =>
      typeof item === "string"
        ? { value: item, label: item, keywords: group.value }
        : {
            value: item.value,
            label: item.label,
            keywords: item.keywords
              ? `${group.value} ${item.keywords}`
              : group.value,
          },
    ),
  }));
}

function matchesQuery(item: NormalizedOption, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const haystack = `${item.label} ${item.keywords}`.toLowerCase();
  const strippedHaystack = stripNonAlnum(haystack);
  const tokens = trimmed.split(/\s+/);

  return tokens.every((token) => {
    if (haystack.includes(token)) return true;
    const strippedToken = stripNonAlnum(token);
    return strippedToken.length > 0 && strippedHaystack.includes(strippedToken);
  });
}

export interface ComboBoxProps {
  icon?: ReactNode;
  items?: readonly ComboBoxInputGroup[];
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  emptyText?: string;
  className?: string;
  inputClassName?: string;
  ariaLabel?: string;
}

export default function ComboBox({
  icon,
  items = PLACE_GROUPS,
  value,
  onValueChange,
  placeholder = "Classroom  |  Lab  |  Office  |  Cabin",
  emptyText = "Location not found.",
  className,
  inputClassName,
  ariaLabel,
}: ComboBoxProps) {
  const normalizedGroups = useMemo(() => normalizeGroups(items), [items]);

  const optionByValue = useMemo(() => {
    const map = new Map<string, NormalizedOption>();
    for (const group of normalizedGroups) {
      for (const item of group.items) {
        map.set(item.value, item);
      }
    }
    return map;
  }, [normalizedGroups]);

  const selectedOption =
    value === undefined
      ? undefined
      : value
        ? (optionByValue.get(value) ?? null)
        : null;

  const anchor = useComboboxAnchor();

  return (
    <div className={cn("flex flex-col gap-2 w-full items-center", className)}>
      <Combobox
        items={normalizedGroups}
        autoHighlight
        filter={matchesQuery}
        itemToStringLabel={(item) => item.label}
        itemToStringValue={(item) => item.value}
        isItemEqualToValue={(a, b) => a.value === b.value}
        {...(value !== undefined ? { value: selectedOption } : {})}
        onValueChange={(next) => {
          onValueChange?.(next ? next.value : null);
        }}
      >
        <ComboboxInput
          anchor={anchor}
          aria-label={ariaLabel}
          placeholder={placeholder}
          showClear={true}
          className={cn("h-15 w-full p-2 gap-2", inputClassName)}
        >
          {icon ? <InputGroupAddon>{icon}</InputGroupAddon> : null}
        </ComboboxInput>
        <ComboboxContent className="p-2 min-w-(--anchor-width)" anchor={anchor}>
          <ComboboxEmpty>{emptyText}</ComboboxEmpty>
          <ComboboxList>
            {(group, index) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(item) => (
                    <ComboboxItem
                      key={item.value}
                      value={item}
                      className={"py-2"}
                    >
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
                {index < normalizedGroups.length - 1 && <ComboboxSeparator />}
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
