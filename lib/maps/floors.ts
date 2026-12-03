import { floor2 } from "./graph_floor2";
import { floor4 } from "./graph_floor4";
import {
  buildGraph,
  findPath,
  routeCheckpoints,
  routeDirections,
} from "./pathfinding";
import type {
  FloorData,
  FloorKey,
  Graph,
  NodeType,
  PlaceGroup,
  PlaceNode,
  PlaceOption,
  RouteLeg,
  RoutePlan,
} from "./types";

export const FLOOR_KEYS: FloorKey[] = ["floor2", "floor4"];

export const FLOORS: Record<FloorKey, FloorData> = {
  floor2,
  floor4,
};

function makeNames(nodes: PlaceNode[], width: number, height: number) {
  const duplicates = new Map<string, PlaceNode[]>();
  for (const node of nodes.filter((node) => node.type !== "corridor")) {
    duplicates.set(node.label, [...(duplicates.get(node.label) ?? []), node]);
  }
  return Object.fromEntries(
    [...duplicates].flatMap(([label, places]) => {
      if (places.length === 1) return [[places[0].id, label]];
      const positions = places.map((node) => ({
        node,
        side: node.x < width / 2 ? "west" : "east",
        height: node.y < height / 2 ? "north" : "south",
      }));
      const sidesUnique =
        new Set(positions.map((item) => item.side)).size === places.length;
      const cornersUnique =
        new Set(positions.map((item) => `${item.side}-${item.height}`)).size ===
        places.length;
      return positions.map(({ node, side, height: vertical }, i) => [
        node.id,
        `${label} (${
          sidesUnique
            ? side
            : cornersUnique
              ? `${side}, ${vertical}`
              : `#${i + 1}`
        })`,
      ]);
    }),
  );
}

export const FLOOR_GRAPHS: Record<FloorKey, Graph> = {
  floor2: buildGraph(floor2),
  floor4: buildGraph(floor4),
};

export const FLOOR_NAMES: Record<FloorKey, Record<string, string>> = {
  floor2: makeNames(
    Object.values(FLOOR_GRAPHS.floor2.nodes),
    floor2.width,
    floor2.height,
  ),
  floor4: makeNames(
    Object.values(FLOOR_GRAPHS.floor4.nodes),
    floor4.width,
    floor4.height,
  ),
};

const TYPE_ORDER: Record<NodeType, number> = {
  cr: 0,
  lab: 1,
  office: 2,
  other: 3,
  s_room: 4,
  toilet: 5,
  stairs: 6,
  lift: 7,
  corridor: 8,
};

const TYPE_KEYWORDS: Record<NodeType, string> = {
  cr: "classroom cr lecture hall",
  lab: "laboratory lab",
  office: "office hod cabin",
  other: "seminar hall auditorium",
  s_room: "faculty cabin staff room s-room",
  toilet: "washroom restroom bathroom toilet",
  stairs: "stairs staircase steps",
  lift: "lift elevator",
  corridor: "corridor",
};

export function encodePlaceId(floorKey: FloorKey, nodeId: string): string {
  return `${floorKey}:${nodeId}`;
}

export function decodePlaceId(
  raw: string | null | undefined,
): { floorKey: FloorKey; nodeId: string } | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const sep = trimmed.indexOf(":");
  if (sep !== -1) {
    const floorPart = trimmed.slice(0, sep) as FloorKey;
    const nodeId = trimmed.slice(sep + 1);
    if (floorPart in FLOOR_GRAPHS && FLOOR_GRAPHS[floorPart].nodes[nodeId]) {
      return { floorKey: floorPart, nodeId };
    }
  }

  for (const key of FLOOR_KEYS) {
    if (FLOOR_GRAPHS[key].nodes[trimmed]) {
      return { floorKey: key, nodeId: trimmed };
    }
  }

  return null;
}

function buildFloorPlaceOptions(floorKey: FloorKey): PlaceOption[] {
  const floor = FLOORS[floorKey];
  const graph = FLOOR_GRAPHS[floorKey];
  const names = FLOOR_NAMES[floorKey];

  return Object.values(graph.nodes)
    .filter((node) => node.type !== "corridor")
    .sort((a, b) => {
      const typeDiff = TYPE_ORDER[a.type] - TYPE_ORDER[b.type];
      if (typeDiff !== 0) return typeDiff;
      return (names[a.id] ?? a.label).localeCompare(
        names[b.id] ?? b.label,
        undefined,
        { numeric: true, sensitivity: "base" },
      );
    })
    .map((node) => {
      const label = names[node.id] ?? node.label;
      return {
        value: encodePlaceId(floorKey, node.id),
        label,
        floorKey,
        nodeId: node.id,
        type: node.type,
        keywords: `${floor.title} ${node.id.replaceAll("_", " ")} ${TYPE_KEYWORDS[node.type]}`,
      };
    });
}

export const PLACE_GROUPS: PlaceGroup[] = FLOOR_KEYS.map((floorKey) => ({
  value: FLOORS[floorKey].title,
  items: buildFloorPlaceOptions(floorKey),
}));

export const PLACE_LOOKUP: Record<string, PlaceOption> = Object.fromEntries(
  PLACE_GROUPS.flatMap((group) =>
    group.items.map((item) => [item.value, item]),
  ),
);

export function getPlaceMeta(
  encoded: string | null | undefined,
): {
  encoded: string;
  floorKey: FloorKey;
  floorTitle: string;
  nodeId: string;
  label: string;
  node: PlaceNode;
} | null {
  const decoded = decodePlaceId(encoded);
  if (!decoded) return null;
  const { floorKey, nodeId } = decoded;
  const node = FLOOR_GRAPHS[floorKey].nodes[nodeId];
  const label = FLOOR_NAMES[floorKey][nodeId] ?? node.label;
  return {
    encoded: encodePlaceId(floorKey, nodeId),
    floorKey,
    floorTitle: FLOORS[floorKey].title,
    nodeId,
    label,
    node,
  };
}

function buildRouteLeg(
  floorKey: FloorKey,
  fromNodeId: string,
  toNodeId: string,
): RouteLeg | null {
  const floor = FLOORS[floorKey];
  const graph = FLOOR_GRAPHS[floorKey];
  const names = FLOOR_NAMES[floorKey];
  const result = findPath(graph, fromNodeId, toNodeId);
  if (!result) return null;

  return {
    floorKey,
    floor,
    graph,
    result,
    checkpoints: routeCheckpoints(graph, result.path),
    steps: routeDirections(graph, result.path, names),
  };
}

const SHARED_CONNECTOR_IDS = Object.values(FLOOR_GRAPHS.floor2.nodes)
  .filter(
    (node) =>
      (node.type === "lift" || node.type === "stairs") &&
      Boolean(FLOOR_GRAPHS.floor4.nodes[node.id]),
  )
  .map((node) => node.id);

export function computeRoute(
  fromEncoded: string | null | undefined,
  toEncoded: string | null | undefined,
  options?: { preferLift?: boolean },
): RoutePlan | null {
  const from = getPlaceMeta(fromEncoded);
  const to = getPlaceMeta(toEncoded);
  if (!from || !to) return null;

  if (from.floorKey === to.floorKey && from.nodeId === to.nodeId) {
    return {
      kind: "same-place",
      floorKey: from.floorKey,
      nodeId: from.nodeId,
      label: from.label,
    };
  }

  if (from.floorKey === to.floorKey) {
    const leg = buildRouteLeg(from.floorKey, from.nodeId, to.nodeId);
    if (!leg) return null;
    return {
      kind: "same-floor",
      leg,
      totalPixels: leg.result.pixels,
    };
  }

  const liftOnlyIds = SHARED_CONNECTOR_IDS.filter(
    (id) => FLOOR_GRAPHS[from.floorKey].nodes[id].type === "lift",
  );
  const candidates =
    options?.preferLift && liftOnlyIds.length > 0
      ? liftOnlyIds
      : SHARED_CONNECTOR_IDS;

  let best: {
    connectorId: string;
    leg1: RouteLeg;
    leg2: RouteLeg;
    totalPixels: number;
  } | null = null;

  for (const connectorId of candidates) {
    const leg1 = buildRouteLeg(from.floorKey, from.nodeId, connectorId);
    const leg2 = buildRouteLeg(to.floorKey, connectorId, to.nodeId);
    if (!leg1 || !leg2) continue;
    const totalPixels = leg1.result.pixels + leg2.result.pixels;
    if (!best || totalPixels < best.totalPixels) {
      best = { connectorId, leg1, leg2, totalPixels };
    }
  }

  if (!best) return null;
  const connectorNode = FLOOR_GRAPHS[from.floorKey].nodes[best.connectorId];
  const connectorLabel =
    FLOOR_NAMES[from.floorKey][best.connectorId] ?? connectorNode.label;

  return {
    kind: "cross-floor",
    connectorId: best.connectorId,
    connectorLabel,
    connectorType: connectorNode.type === "lift" ? "lift" : "stairs",
    legs: [best.leg1, best.leg2],
    totalPixels: best.totalPixels,
  };
}
