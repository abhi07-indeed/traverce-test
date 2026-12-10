"use client";

import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SheetClose } from "@/components/ui/sheet";
import { ReactNode } from "react";

import { useRouter } from "next/navigation";

import {
  Item,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemActions,
} from "@/components/ui/item";

type Tile = {
  icon: ReactNode;
  title: string;
  description: string;
  variant?: "default" | "destructive";
};

export default function ItemTile({
  item,
  redirectTo,
}: {
  item: Tile;
  redirectTo: string;
}) {
  const router = useRouter();

  return (
    <Card className="p-0">
      <Item className="m-0">
        <ItemMedia variant={"icon"}>{item.icon}</ItemMedia>
        <ItemContent>
          <ItemTitle>{item.title}</ItemTitle>
          <ItemDescription>{item.description}</ItemDescription>
        </ItemContent>

        <ItemActions>
          <SheetClose
            render={
              <Button
                size="icon"
                variant={item.variant}
                onClick={() => router.push(redirectTo)}
              />
            }
          >
            <ArrowRightIcon />
          </SheetClose>
        </ItemActions>
      </Item>
    </Card>
  );
}
