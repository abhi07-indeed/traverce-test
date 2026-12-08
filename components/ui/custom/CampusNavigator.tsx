"use client";

import { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  ArrowUpDown,
  CheckCircle2,
  Flag,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Navigation,
  Route as RouteIcon,
  X,
} from "lucide-react";

import { Alert, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import ComboBox from "@/components/ui/custom/Combobox";
import RouteMapCard from "@/components/ui/custom/RouteMapCard";
import {
  computeRoute,
  FLOOR_GRAPHS,
  FLOOR_KEYS,
  FLOORS,
  getPlaceMeta,
} from "@/lib/maps/floors";
import type { FloorKey } from "@/lib/maps/types";
import { cn } from "@/lib/utils";

export interface CampusNavigatorProps {
  initialTo?: string;
  initialFrom?: string;
}

export default function CampusNavigator({
  initialTo,
  initialFrom,
}: CampusNavigatorProps) {
  const resolvedInitialTo = getPlaceMeta(initialTo)?.encoded ?? null;
  const resolvedInitialFrom = getPlaceMeta(initialFrom)?.encoded ?? null;

  const [from, setFrom] = useState<string | null>(resolvedInitialFrom);
  const [to, setTo] = useState<string | null>(resolvedInitialTo);
  const [preferLift, setPreferLift] = useState(false);
  const [activeLegIndex, setActiveLegIndex] = useState<0 | 1>(0);
  const [showPreviewMap, setShowPreviewMap] = useState(false);
  const [previewFloorKey, setPreviewFloorKey] = useState<FloorKey>(
    () => getPlaceMeta(initialTo)?.floorKey ?? "floor2",
  );

  const fromMeta = useMemo(() => getPlaceMeta(from), [from]);
  const toMeta = useMemo(() => getPlaceMeta(to), [to]);

  const isCrossFloor = Boolean(
    fromMeta && toMeta && fromMeta.floorKey !== toMeta.floorKey,
  );

  const route = useMemo(() => {
    if (!from || !to) return null;
    return computeRoute(from, to, { preferLift });
  }, [from, preferLift, to]);

  const handleFromChange = (next: string | null) => {
    setFrom(next);
    setActiveLegIndex(0);
  };

  const handleToChange = (next: string | null) => {
    setTo(next);
    const meta = getPlaceMeta(next);
    if (meta) setPreviewFloorKey(meta.floorKey);
    setActiveLegIndex(0);
  };

  const handleSwap = () => {
    const nextFrom = to;
    const nextTo = from;
    setFrom(nextFrom);
    setTo(nextTo);
    setActiveLegIndex(0);
  };

  const handleClear = () => {
    setFrom(null);
    setTo(null);
    setActiveLegIndex(0);
  };

  const previewNodeId =
    toMeta?.floorKey === previewFloorKey
      ? toMeta.nodeId
      : fromMeta?.floorKey === previewFloorKey
        ? fromMeta.nodeId
        : null;

  const previewHighlightKind =
    toMeta?.floorKey === previewFloorKey ? "destination" : "start";

  const previewTabs = FLOOR_KEYS.map((key) => ({
    key,
    label: FLOORS[key].title,
    active: previewFloorKey === key,
    onClick: () => setPreviewFloorKey(key),
  }));

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 lg:grid lg:grid-cols-[380px_1fr] lg:items-start">
      <div className="flex flex-col gap-4">
        {!route ? (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setShowPreviewMap((prev) => !prev)}
          >
            <MapIcon />
            {showPreviewMap ? "Hide Floor Map Preview" : "Browse Floor Maps"}
          </Button>
        ) : null}

        {route?.kind === "same-floor" ? (
          <RouteMapCard
            floorKey={route.leg.floorKey}
            floor={route.leg.floor}
            graph={route.leg.graph}
            result={route.leg.result}
            checkpoints={route.leg.checkpoints}
            badges={[
              {
                label: `${Math.max(0, route.leg.checkpoints.length - 1)} turns`,
                variant: "secondary",
              },
            ]}
          />
        ) : null}

        {route?.kind === "cross-floor" ? (
          <RouteMapCard
            floorKey={route.legs[activeLegIndex].floorKey}
            floor={route.legs[activeLegIndex].floor}
            graph={route.legs[activeLegIndex].graph}
            result={route.legs[activeLegIndex].result}
            checkpoints={route.legs[activeLegIndex].checkpoints}
            startMarkerLabel={
              activeLegIndex === 0
                ? "S"
                : route.connectorType === "lift"
                  ? "LIFT"
                  : "STAIR"
            }
            endMarkerLabel={
              activeLegIndex === 0
                ? route.connectorType === "lift"
                  ? "LIFT"
                  : "STAIR"
                : "D"
            }
            badges={[
              {
                label: `Step ${activeLegIndex + 1} of 2`,
                variant: "secondary",
              },
            ]}
            floorTabs={[
              {
                key: "step-1",
                label: `1. ${route.legs[0].floor.title}`,
                active: activeLegIndex === 0,
                onClick: () => setActiveLegIndex(0),
              },
              {
                key: "step-2",
                label: `2. ${route.legs[1].floor.title}`,
                active: activeLegIndex === 1,
                onClick: () => setActiveLegIndex(1),
              },
            ]}
          />
        ) : null}

        {route?.kind === "same-place" ? (
          <RouteMapCard
            floorKey={route.floorKey}
            floor={FLOORS[route.floorKey]}
            graph={FLOOR_GRAPHS[route.floorKey]}
            result={null}
            checkpoints={[]}
            highlightNodeId={route.nodeId}
            highlightKind="same"
            badges={[{ label: "Current Location", variant: "secondary" }]}
          />
        ) : null}

        {!route && showPreviewMap ? (
          <RouteMapCard
            floorKey={previewFloorKey}
            floor={FLOORS[previewFloorKey]}
            graph={FLOOR_GRAPHS[previewFloorKey]}
            result={null}
            checkpoints={[]}
            highlightNodeId={previewNodeId}
            highlightKind={previewHighlightKind}
            floorTabs={previewTabs}
            badges={[{ label: "Preview", variant: "outline" }]}
          />
        ) : null}

        {!route && !showPreviewMap ? (
          <Card className={cn("hidden lg:flex")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Flag className="size-4" />
                {toMeta
                  ? `Destination Ready: ${toMeta.label}`
                  : "Map Waiting for Route"}
              </CardTitle>
            </CardHeader>
          </Card>
        ) : null}
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardContent className="flex flex-col gap-4">
            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel>From (Source)</FieldLabel>
                {fromMeta ? (
                  <Badge variant="outline">{fromMeta.floorTitle}</Badge>
                ) : null}
              </div>
              <ComboBox
                icon={<Navigation />}
                value={from}
                onValueChange={handleFromChange}
                placeholder="Select starting location..."
                inputClassName="h-12"
                ariaLabel="Source location"
              />
            </Field>

            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel>To (Destination)</FieldLabel>
                {toMeta ? (
                  <Badge variant="secondary">{toMeta.floorTitle}</Badge>
                ) : null}
              </div>
              <ComboBox
                icon={<LocateFixed />}
                value={to}
                onValueChange={handleToChange}
                placeholder="Select destination..."
                inputClassName="h-12"
                ariaLabel="Destination location"
              />
            </Field>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                disabled={!from && !to}
                onClick={handleSwap}
              >
                <ArrowUpDown />
                Swap
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={!from && !to}
                onClick={handleClear}
              >
                <X />
                Clear
              </Button>
            </div>

            {isCrossFloor ? (
              <>
                <Separator />
                <Field orientation="horizontal" className="justify-between">
                  <FieldLabel htmlFor="prefer-lift">
                    Prefer Lift (Accessible)
                  </FieldLabel>
                  <Switch
                    id="prefer-lift"
                    checked={preferLift}
                    onCheckedChange={(checked) => {
                      setPreferLift(checked);
                      setActiveLegIndex(0);
                    }}
                  />
                </Field>
              </>
            ) : null}
          </CardContent>

          <CardFooter>
            {!fromMeta && !toMeta ? (
              <Alert>
                <MapPin />
                <AlertTitle>Enter Source & Destination</AlertTitle>
              </Alert>
            ) : null}

            {fromMeta && !toMeta ? (
              <Alert status="info">
                <Navigation />
                <AlertTitle>
                  Source: {fromMeta.label} ({fromMeta.floorTitle})
                </AlertTitle>
              </Alert>
            ) : null}

            {route?.kind === "same-place" ? (
              <Alert status="success">
                <CheckCircle2 />
                <AlertTitle>You are already at your destination</AlertTitle>
              </Alert>
            ) : null}

            {route?.kind === "same-floor" ? (
              <Alert status="success">
                <RouteIcon />
                <AlertTitle>Route ready on {route.leg.floor.title}</AlertTitle>
              </Alert>
            ) : null}

            {route?.kind === "cross-floor" ? (
              <Alert status="info">
                <ArrowRightLeft />
                <AlertTitle>Cross-floor via {route.connectorLabel}</AlertTitle>
              </Alert>
            ) : null}
          </CardFooter>
        </Card>

        {toMeta && !fromMeta ? (
          <Alert status="info">
            <LocateFixed />
            <AlertTitle>
              Destination: {toMeta.label} ({toMeta.floorTitle})
            </AlertTitle>
          </Alert>
        ) : null}
      </div>
    </div>
  );
}
