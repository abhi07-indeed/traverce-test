"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Focus, RotateCcw, RotateCw, Scan } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { FloorData, FloorKey, Graph, PathResult } from "@/lib/maps/types";
import { cn } from "@/lib/utils";

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;

type ViewState = {
  zoom: number;
  tx: number;
  ty: number;
};

export interface FloorTab {
  key: string;
  label: string;
  active: boolean;
  onClick: () => void;
}

export interface RouteMapCardProps {
  floorKey: FloorKey;
  floor: FloorData;
  graph: Graph;
  result: PathResult | null;
  checkpoints: string[];
  highlightNodeId?: string | null;
  highlightKind?: "destination" | "start" | "same";
  startMarkerLabel?: string;
  endMarkerLabel?: string;
  floorTabs?: FloorTab[];
  badges?: {
    label: string;
    variant?: "default" | "secondary" | "outline" | "destructive";
  }[];
  className?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function rotatedPoint(
  x: number,
  y: number,
  width: number,
  height: number,
  rotation: number,
) {
  const dx = x - width / 2;
  const dy = y - height / 2;
  if (rotation === 90) return { x: -dy, y: dx };
  if (rotation === 180) return { x: -dx, y: -dy };
  if (rotation === 270) return { x: dy, y: -dx };
  return { x: dx, y: dy };
}

export default function RouteMapCard({
  floorKey,
  floor,
  graph,
  result,
  checkpoints,
  highlightNodeId,
  highlightKind = "destination",
  startMarkerLabel = "S",
  endMarkerLabel = "D",
  floorTabs,
  badges,
  className,
}: RouteMapCardProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [view, setView] = useState<ViewState>({ zoom: 1, tx: 0, ty: 0 });
  const [rotation, setRotation] = useState(0);
  const rotationRef = useRef(rotation);
  const viewRef = useRef<ViewState>({ zoom: 1, tx: 0, ty: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureRef = useRef<{
    lastSingle: { x: number; y: number } | null;
    lastPinch: { mid: { x: number; y: number }; dist: number } | null;
    downPos: { x: number; y: number } | null;
    moved: boolean;
    lastTapAt: number;
    lastTapPos: { x: number; y: number } | null;
    lastTouchDoubleTapAt: number;
  }>({
    lastSingle: null,
    lastPinch: null,
    downPos: null,
    moved: false,
    lastTapAt: 0,
    lastTapPos: null,
    lastTouchDoubleTapAt: 0,
  });

  const commitView = useCallback((next: ViewState) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const clampTransform = useCallback(
    (
      zoom: number,
      tx: number,
      ty: number,
      vw: number,
      vh: number,
      angle = rotationRef.current,
    ): ViewState => {
      if (vw <= 0 || vh <= 0) return { zoom: 1, tx: 0, ty: 0 };
      const clampedZoom = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
      const rotated = angle % 180 !== 0;
      const mapWidth = rotated ? floor.height : floor.width;
      const mapHeight = rotated ? floor.width : floor.height;
      const base = Math.min(vw / mapWidth, vh / mapHeight);
      const eff = base * clampedZoom;
      const scaledW = mapWidth * eff;
      const scaledH = mapHeight * eff;

      const clampedTx =
        scaledW <= vw ? 0 : clamp(tx, (vw - scaledW) / 2, (scaledW - vw) / 2);
      const clampedTy =
        scaledH <= vh ? 0 : clamp(ty, (vh - scaledH) / 2, (scaledH - vh) / 2);

      return { zoom: clampedZoom, tx: clampedTx, ty: clampedTy };
    },
    [floor.height, floor.width],
  );

  const resetView = useCallback(
    (vw = viewport.width, vh = viewport.height) => {
      commitView(clampTransform(1, 0, 0, vw, vh));
    },
    [clampTransform, commitView, viewport.height, viewport.width],
  );

  const rotateMap = (delta: number) => {
    const angle = (rotation + delta + 360) % 360;
    rotationRef.current = angle;
    setRotation(angle);
    commitView(
      clampTransform(
        view.zoom,
        view.tx,
        view.ty,
        viewport.width,
        viewport.height,
        angle,
      ),
    );
  };

  const zoomAroundPoint = useCallback(
    (factor: number, cx: number, cy: number, vw: number, vh: number) => {
      if (vw <= 0 || vh <= 0) return;
      const { zoom: z0, tx: tx0, ty: ty0 } = viewRef.current;
      const rotated = rotation % 180 !== 0;
      const mapWidth = rotated ? floor.height : floor.width;
      const mapHeight = rotated ? floor.width : floor.height;
      const base = Math.min(vw / mapWidth, vh / mapHeight);
      const s0 = base * z0;
      const nextZoom = clamp(z0 * factor, MIN_ZOOM, MAX_ZOOM);
      const s1 = base * nextZoom;

      const mapX = (cx - vw / 2 - tx0) / s0;
      const mapY = (cy - vh / 2 - ty0) / s0;
      const nextTx = cx - vw / 2 - mapX * s1;
      const nextTy = cy - vh / 2 - mapY * s1;

      commitView(clampTransform(nextZoom, nextTx, nextTy, vw, vh));
    },
    [clampTransform, commitView, floor.height, floor.width, rotation],
  );

  const fitRoute = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    if (vw <= 0 || vh <= 0) return;

    const focusIds = result?.path?.length
      ? result.path
      : highlightNodeId
        ? [highlightNodeId]
        : [];
    if (focusIds.length === 0) {
      resetView(vw, vh);
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const id of focusIds) {
      const node = graph.nodes[id];
      if (!node) continue;
      const point = rotatedPoint(
        node.x,
        node.y,
        floor.width,
        floor.height,
        rotation,
      );
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }

    const pad = focusIds.length === 1 ? 360 : 220;
    const boxW = Math.max(1, maxX - minX + pad * 2);
    const boxH = Math.max(1, maxY - minY + pad * 2);
    const rotated = rotation % 180 !== 0;
    const mapWidth = rotated ? floor.height : floor.width;
    const mapHeight = rotated ? floor.width : floor.height;
    const base = Math.min(vw / mapWidth, vh / mapHeight);
    const targetScale = Math.min(vw / boxW, vh / boxH);
    const targetZoom = clamp(targetScale / base, MIN_ZOOM, 3.5);
    const eff = base * targetZoom;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    commitView(
      clampTransform(targetZoom, -centerX * eff, -centerY * eff, vw, vh),
    );
  }, [
    clampTransform,
    commitView,
    floor.height,
    floor.width,
    graph.nodes,
    highlightNodeId,
    resetView,
    result,
    rotation,
  ]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const vw = el.clientWidth;
      const vh = el.clientHeight;
      setViewport((prev) =>
        prev.width === vw && prev.height === vh
          ? prev
          : { width: vw, height: vh },
      );
      if (vw > 0 && vh > 0) {
        const cur = viewRef.current;
        commitView(clampTransform(cur.zoom, cur.tx, cur.ty, vw, vh));
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [clampTransform, commitView]);

  // Reset to fitted overview when floor changes
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    if (vw > 0 && vh > 0) {
      commitView(clampTransform(1, 0, 0, vw, vh));
    }
  }, [floorKey, clampTransform, commitView]);

  // Non-passive wheel listener for smooth cursor-centered zoom and trackpad pinch
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      e.preventDefault();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const rawDelta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const clampedDelta = clamp(rawDelta, -240, 240);
      const sensitivity = e.ctrlKey ? 0.01 : 0.0025;
      const factor = Math.exp(-clampedDelta * sensitivity);

      zoomAroundPoint(factor, cx, cy, rect.width, rect.height);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [zoomAroundPoint]);

  const getLocalPoint = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic events
    }

    const pt = getLocalPoint(e);
    pointersRef.current.set(e.pointerId, { x: pt.x, y: pt.y });

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
      gestureRef.current.lastSingle = { x: pt.x, y: pt.y };
      gestureRef.current.lastPinch = null;
      gestureRef.current.downPos = { x: pt.x, y: pt.y };
      gestureRef.current.moved = false;
    } else if (pointersRef.current.size >= 2) {
      setIsDragging(false);
      gestureRef.current.lastSingle = null;
      gestureRef.current.moved = true;
      const [p1, p2] = Array.from(pointersRef.current.values());
      gestureRef.current.lastPinch = {
        mid: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y),
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    const pt = getLocalPoint(e);
    pointersRef.current.set(e.pointerId, { x: pt.x, y: pt.y });

    if (pointersRef.current.size === 1) {
      const prev = gestureRef.current.lastSingle;
      if (!prev) {
        gestureRef.current.lastSingle = { x: pt.x, y: pt.y };
        return;
      }
      if (
        gestureRef.current.downPos &&
        Math.hypot(
          pt.x - gestureRef.current.downPos.x,
          pt.y - gestureRef.current.downPos.y,
        ) > 6
      ) {
        gestureRef.current.moved = true;
      }

      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      gestureRef.current.lastSingle = { x: pt.x, y: pt.y };

      const cur = viewRef.current;
      commitView(
        clampTransform(cur.zoom, cur.tx + dx, cur.ty + dy, pt.width, pt.height),
      );
    } else if (pointersRef.current.size >= 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const prevPinch = gestureRef.current.lastPinch;

      if (prevPinch && prevPinch.dist > 5 && dist > 5) {
        const rotated = rotation % 180 !== 0;
        const mapWidth = rotated ? floor.height : floor.width;
        const mapHeight = rotated ? floor.width : floor.height;
        const base = Math.min(pt.width / mapWidth, pt.height / mapHeight);
        const cur = viewRef.current;
        const s0 = base * cur.zoom;
        const nextZoom = clamp(
          cur.zoom * (dist / prevPinch.dist),
          MIN_ZOOM,
          MAX_ZOOM,
        );
        const s1 = base * nextZoom;

        const mapX = (prevPinch.mid.x - pt.width / 2 - cur.tx) / s0;
        const mapY = (prevPinch.mid.y - pt.height / 2 - cur.ty) / s0;
        const nextTx = mid.x - pt.width / 2 - mapX * s1;
        const nextTy = mid.y - pt.height / 2 - mapY * s1;

        commitView(
          clampTransform(nextZoom, nextTx, nextTy, pt.width, pt.height),
        );
      }

      gestureRef.current.lastPinch = { mid, dist };
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    const pt = getLocalPoint(e);
    const wasSingleTap =
      e.type === "pointerup" &&
      e.pointerType === "touch" &&
      pointersRef.current.size === 1 &&
      !gestureRef.current.moved;

    pointersRef.current.delete(e.pointerId);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (pointersRef.current.size === 1) {
      const [remaining] = Array.from(pointersRef.current.values());
      gestureRef.current.lastPinch = null;
      gestureRef.current.lastSingle = { x: remaining.x, y: remaining.y };
      setIsDragging(true);
    } else if (pointersRef.current.size === 0) {
      gestureRef.current.lastPinch = null;
      gestureRef.current.lastSingle = null;
      setIsDragging(false);
    }

    if (wasSingleTap) {
      const now = Date.now();
      const prevTap = gestureRef.current.lastTapPos;
      if (
        now - gestureRef.current.lastTapAt < 300 &&
        prevTap &&
        Math.hypot(pt.x - prevTap.x, pt.y - prevTap.y) < 28
      ) {
        gestureRef.current.lastTapAt = 0;
        gestureRef.current.lastTapPos = null;
        gestureRef.current.lastTouchDoubleTapAt = now;
        if (viewRef.current.zoom < 2.2) {
          zoomAroundPoint(
            2.5 / viewRef.current.zoom,
            pt.x,
            pt.y,
            pt.width,
            pt.height,
          );
        } else {
          resetView(pt.width, pt.height);
        }
      } else {
        gestureRef.current.lastTapAt = now;
        gestureRef.current.lastTapPos = { x: pt.x, y: pt.y };
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (Date.now() - gestureRef.current.lastTouchDoubleTapAt < 400) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    if (viewRef.current.zoom < 2.2) {
      zoomAroundPoint(
        2.5 / viewRef.current.zoom,
        cx,
        cy,
        rect.width,
        rect.height,
      );
    } else {
      resetView(rect.width, rect.height);
    }
  };

  const baseScale = useMemo(() => {
    if (viewport.width <= 0 || viewport.height <= 0) return 0;
    const rotated = rotation % 180 !== 0;
    const mapWidth = rotated ? floor.height : floor.width;
    const mapHeight = rotated ? floor.width : floor.height;
    return Math.min(viewport.width / mapWidth, viewport.height / mapHeight);
  }, [floor.height, floor.width, rotation, viewport.height, viewport.width]);

  const effectiveScale = baseScale * view.zoom;
  const markerScale = 1 / Math.pow(view.zoom, 0.55);

  const imageHref = floor.image.startsWith("/")
    ? floor.image
    : `/${floor.image}`;
  const pathPoints = useMemo(() => {
    if (!result) return "";
    return result.path
      .map((id) => `${graph.nodes[id].x},${graph.nodes[id].y}`)
      .join(" ");
  }, [graph.nodes, result]);

  const startNode = result?.path[0] ? graph.nodes[result.path[0]] : null;
  const endNodeId =
    checkpoints.length > 0
      ? checkpoints[checkpoints.length - 1]
      : result?.path[result.path.length - 1];
  const endNode = endNodeId ? graph.nodes[endNodeId] : null;
  const intermediateCheckpoints =
    checkpoints.length > 1 ? checkpoints.slice(0, -1) : [];
  const soloNode =
    !result && highlightNodeId ? graph.nodes[highlightNodeId] : null;

  const zoomPercent = Math.round(view.zoom * 100);
  const canFocus = Boolean(result?.path?.length || highlightNodeId);
  const activeFloorTab = floorTabs?.find((tab) => tab.active) ?? floorTabs?.[0];

  const svgOverlay = (
    <svg
      width={floor.width}
      height={floor.height}
      viewBox={`0 0 ${floor.width} ${floor.height}`}
      shapeRendering="geometricPrecision"
      className="block select-none pointer-events-none"
    >
      <image href={imageHref} width={floor.width} height={floor.height} />

      {result && (
        <>
          <polyline
            points={pathPoints}
            fill="none"
            stroke="#000000"
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={pathPoints}
            fill="none"
            stroke="#e63946"
            strokeWidth={10}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {intermediateCheckpoints.map((id, idx) => {
            const node = graph.nodes[id];
            if (!node) return null;
            return (
              <g
                key={`${id}-${idx}`}
                transform={`translate(${node.x}, ${node.y}) scale(${markerScale})`}
              >
                <title>{node.label}</title>
                <circle cx={4} cy={4} r={28} fill="#000000" />
                <circle
                  cx={0}
                  cy={0}
                  r={28}
                  fill="#ffdc58"
                  stroke="#000000"
                  strokeWidth={5}
                />
                <text
                  x={0}
                  y={1}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#000000"
                  fontSize={24}
                  fontWeight={800}
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}

          {startNode && (
            <g
              transform={`translate(${startNode.x}, ${startNode.y}) scale(${markerScale})`}
            >
              <title>{startNode.label}</title>
              <circle cx={5} cy={5} r={38} fill="#000000" />
              <circle
                cx={0}
                cy={0}
                r={38}
                fill="#22c55e"
                stroke="#000000"
                strokeWidth={6}
              />
              <text
                x={0}
                y={1}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#000000"
                fontSize={startMarkerLabel.length > 2 ? 18 : 30}
                fontWeight={900}
              >
                {startMarkerLabel}
              </text>
            </g>
          )}

          {endNode && (
            <g
              transform={`translate(${endNode.x}, ${endNode.y}) scale(${markerScale})`}
            >
              <title>{endNode.label}</title>
              <circle cx={5} cy={5} r={40} fill="#000000" />
              <circle
                cx={0}
                cy={0}
                r={40}
                fill="#e63946"
                stroke="#000000"
                strokeWidth={6}
              />
              <text
                x={0}
                y={1}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#ffffff"
                fontSize={endMarkerLabel.length > 2 ? 18 : 32}
                fontWeight={900}
              >
                {endMarkerLabel}
              </text>
            </g>
          )}
        </>
      )}

      {soloNode && (
        <g
          transform={`translate(${soloNode.x}, ${soloNode.y}) scale(${markerScale})`}
        >
          <title>{soloNode.label}</title>
          <circle cx={5} cy={5} r={42} fill="#000000" />
          <circle
            cx={0}
            cy={0}
            r={42}
            fill={
              highlightKind === "start"
                ? "#22c55e"
                : highlightKind === "same"
                  ? "#ffdc58"
                  : "#e63946"
            }
            stroke="#000000"
            strokeWidth={6}
          />
          <text
            x={0}
            y={1}
            textAnchor="middle"
            dominantBaseline="central"
            fill={highlightKind === "destination" ? "#ffffff" : "#000000"}
            fontSize={32}
            fontWeight={900}
          >
            {highlightKind === "start"
              ? "S"
              : highlightKind === "same"
                ? "★"
                : "D"}
          </text>
        </g>
      )}
    </svg>
  );

  const mapContent = (
    <>
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          {canFocus ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={fitRoute}
            >
              <Focus />
              Focus
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={
              view.zoom <= MIN_ZOOM + 0.01 && view.tx === 0 && view.ty === 0
            }
            onClick={() => resetView()}
          >
            <Scan />
            Reset
          </Button>
        </div>

        <div className="flex gap-1.5">
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            aria-label="Rotate map counterclockwise"
            title="Rotate counterclockwise"
            onClick={() => rotateMap(-90)}
          >
            <RotateCcw />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            aria-label="Rotate map clockwise"
            title="Rotate clockwise"
            onClick={() => rotateMap(90)}
          >
            <RotateCw />
          </Button>
        </div>
      </div>

      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onDoubleClick={handleDoubleClick}
        role="application"
        aria-label={`${floor.title} interactive campus map`}
        className={cn(
          "relative w-full h-[52vh] min-h-[340px] max-h-[680px] overflow-hidden border-2 border-border bg-white shadow-sm select-none touch-none",
          view.zoom > 1
            ? isDragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-zoom-in",
        )}
      >
        {effectiveScale > 0 ? (
          <div
            style={{
              width: floor.width,
              height: floor.height,
              left: viewport.width / 2 + view.tx - floor.width / 2,
              top: viewport.height / 2 + view.ty - floor.height / 2,
              transformOrigin: "center",
              transform: `rotate(${rotation}deg) scale(${effectiveScale})`,
            }}
            className="absolute top-0 left-0"
          >
            {svgOverlay}
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <svg
              viewBox={`0 0 ${floor.width} ${floor.height}`}
              className="max-h-full max-w-full"
            >
              <image
                href={imageHref}
                width={floor.width}
                height={floor.height}
              />
            </svg>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="outline">Pinch or Scroll to Zoom</Badge>
        <Badge variant="secondary">{zoomPercent}%</Badge>
      </div>
    </>
  );

  const card = (
    <Card className={cn("w-full", className)}>
      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">{floor.title} Map</CardTitle>
          {badges?.map((badge) => (
            <Badge key={badge.label} variant={badge.variant ?? "default"}>
              {badge.label}
            </Badge>
          ))}
        </div>
        {floorTabs && floorTabs.length > 0 ? (
          <TabsList className="w-full max-w-full min-w-0 flex-nowrap justify-start overflow-x-auto overscroll-x-contain">
            {floorTabs.map((tab) => (
              <TabsTrigger key={tab.key} value={tab.key}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        ) : null}
      </CardHeader>

      {floorTabs?.length && activeFloorTab ? (
        <TabsContent value={activeFloorTab.key}>
          <CardContent className="flex flex-col gap-3">
            {mapContent}
          </CardContent>
        </TabsContent>
      ) : (
        <CardContent className="flex flex-col gap-3">{mapContent}</CardContent>
      )}
    </Card>
  );

  return floorTabs?.length && activeFloorTab ? (
    <Tabs
      value={activeFloorTab.key}
      onValueChange={(key) =>
        floorTabs.find((tab) => tab.key === key)?.onClick()
      }
      className="w-full"
    >
      {card}
    </Tabs>
  ) : (
    card
  );
}
