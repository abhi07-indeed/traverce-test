"use client";

import { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  ArrowUpDown,
  CheckCircle2,
  CornerDownRight,
  Flag,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Navigation,
  Route as RouteIcon,
  X,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import type { DirectionStep, FloorKey } from "@/lib/maps/types";
import { cn } from "@/lib/utils";

export interface CampusNavigatorProps {
  initialTo?: string;
  initialFrom?: string;
}

function StepList({ steps }: { steps: DirectionStep[] }) {
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((step, index) => (
        <li
          key={`${step.nodeId}-${index}`}
          className="flex items-start gap-2.5 text-sm"
        >
          <Badge
            variant={
              step.kind === "start"
                ? "secondary"
                : step.kind === "arrive"
                  ? "destructive"
                  : "default"
            }
            className="mt-0.5 shrink-0"
          >
            {step.kind === "start"
              ? "S"
              : step.kind === "arrive"
                ? "D"
                : step.checkpointIndex}
          </Badge>
          <span className="leading-snug text-foreground">
            {step.kind === "start" && <>Start at {step.label}</>}
            {step.kind === "turn" && (
              <>
                Turn <span className="font-semibold">{step.direction}</span>{" "}
                near {step.label}
              </>
            )}
            {step.kind === "arrive" && <>Arrive at {step.label}</>}
          </span>
        </li>
      ))}
    </ol>
  );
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
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-xl">CSE Navigator</CardTitle>
              <Badge>BSNPJ Block</Badge>
            </div>
            <CardDescription>
              {toMeta && !fromMeta
                ? "Destination autofilled. Enter where you are to display the route map."
                : "Select a starting location and destination across 2nd and 4th floors."}
            </CardDescription>
          </CardHeader>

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
                variant="outline"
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
        </Card>

        {!fromMeta && !toMeta ? (
          <Alert>
            <MapPin />
            <AlertTitle>Enter Source & Destination</AlertTitle>
            <AlertDescription>
              Pick both rooms above to plot the shortest path on the map.
            </AlertDescription>
          </Alert>
        ) : null}

        {toMeta && !fromMeta ? (
          <Alert status="info">
            <LocateFixed />
            <AlertTitle>
              Destination: {toMeta.label} ({toMeta.floorTitle})
            </AlertTitle>
            <AlertDescription>
              Input your starting location above to display the map route.
            </AlertDescription>
          </Alert>
        ) : null}

        {fromMeta && !toMeta ? (
          <Alert status="info">
            <Navigation />
            <AlertTitle>
              Source: {fromMeta.label} ({fromMeta.floorTitle})
            </AlertTitle>
            <AlertDescription>
              Select your destination above to display the map route.
            </AlertDescription>
          </Alert>
        ) : null}

        {route?.kind === "same-place" ? (
          <Alert status="success">
            <CheckCircle2 />
            <AlertTitle>You are already at your destination</AlertTitle>
            <AlertDescription>
              {route.label} ({FLOORS[route.floorKey].title})
            </AlertDescription>
          </Alert>
        ) : null}

        {route?.kind === "same-floor" ? (
          <Alert status="success">
            <RouteIcon />
            <AlertTitle>Route ready on {route.leg.floor.title}</AlertTitle>
            <AlertDescription>
              {fromMeta?.label} → {toMeta?.label} •{" "}
              {Math.max(0, route.leg.checkpoints.length - 1)} turns
            </AlertDescription>
          </Alert>
        ) : null}

        {route?.kind === "cross-floor" ? (
          <Alert status="info">
            <ArrowRightLeft />
            <AlertTitle>Cross-floor via {route.connectorLabel}</AlertTitle>
            <AlertDescription>
              Step 1 on {route.legs[0].floor.title} to {route.connectorLabel},
              then go{" "}
              {route.legs[0].floorKey === "floor2" ? "up" : "down"} to{" "}
              {route.legs[1].floor.title}.
            </AlertDescription>
          </Alert>
        ) : null}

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
      </div>

      <div className="flex flex-col gap-4">
        {route?.kind === "same-floor" ? (
          <RouteMapCard
            floorKey={route.leg.floorKey}
            floor={route.leg.floor}
            graph={route.leg.graph}
            result={route.leg.result}
            checkpoints={route.leg.checkpoints}
            subtitle={`${fromMeta?.label} → ${toMeta?.label}`}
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
            subtitle={
              activeLegIndex === 0
                ? `Step 1: ${fromMeta?.label} → ${route.connectorLabel}`
                : `Step 2: ${route.connectorLabel} → ${toMeta?.label}`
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
            subtitle={route.label}
            badges={[{ label: "Current Location", variant: "secondary" }]}
          />
        ) : null}

        {route?.kind === "same-floor" || route?.kind === "cross-floor" ? (
          <Card>
            <CardContent>
              <Accordion>
                <AccordionItem value="directions" className="border-0 shadow-none">
                  <AccordionTrigger className="px-0 py-1 hover:bg-transparent data-[open]:bg-transparent">
                    <span className="flex items-center gap-2">
                      <CornerDownRight className="size-4" />
                      Step-by-Step Directions
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="bg-transparent px-0 pt-3 pb-0">
                    {route.kind === "same-floor" ? (
                      <StepList steps={route.leg.steps} />
                    ) : (
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <Badge>Step 1: {route.legs[0].floor.title}</Badge>
                            <Button
                              type="button"
                              size="xs"
                              variant={activeLegIndex === 0 ? "default" : "outline"}
                              onClick={() => setActiveLegIndex(0)}
                            >
                              Show on map
                            </Button>
                          </div>
                          <StepList steps={route.legs[0].steps} />
                        </div>
                        <Separator />
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <Badge>Step 2: {route.legs[1].floor.title}</Badge>
                            <Button
                              type="button"
                              size="xs"
                              variant={activeLegIndex === 1 ? "default" : "outline"}
                              onClick={() => setActiveLegIndex(1)}
                            >
                              Show on map
                            </Button>
                          </div>
                          <StepList steps={route.legs[1].steps} />
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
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
            subtitle={
              toMeta && toMeta.floorKey === previewFloorKey
                ? `Pinned destination: ${toMeta.label}`
                : "Floor plan preview — select Source & Destination to trace a route"
            }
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
              <CardDescription>
                {toMeta
                  ? `Enter your starting point on the left to plot the route to ${toMeta.label} (${toMeta.floorTitle}).`
                  : "Select your starting location and destination on the left to display the interactive pinch-to-zoom floor map."}
              </CardDescription>
            </CardHeader>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
