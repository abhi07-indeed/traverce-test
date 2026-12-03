export const NODE_TYPES = [
  "cr",
  "s_room",
  "lab",
  "office",
  "toilet",
  "stairs",
  "lift",
  "other",
  "corridor",
] as const;

export type NodeType = (typeof NODE_TYPES)[number];
export type NodeRow = [
  id: string,
  label: string,
  type: NodeType,
  subtype: string,
  x: number,
  y: number,
];
export type EdgeRow = [from: string, to: string, weight: number];

export interface FloorData {
  title: string;
  image: string;
  width: number;
  height: number;
  defaultFrom: string;
  defaultTo: string;
  nodes: NodeRow[];
  edges: EdgeRow[];
}

export interface PlaceNode {
  id: string;
  label: string;
  type: NodeType;
  subtype: string;
  x: number;
  y: number;
}

export interface Graph {
  nodes: Record<string, PlaceNode>;
  adjacency: Record<string, { to: string; weight: number }[]>;
}

export interface PathResult {
  path: string[];
  pixels: number;
}

export type FloorKey = "floor2" | "floor4";

export interface PlaceOption {
  value: string;
  label: string;
  floorKey: FloorKey;
  nodeId: string;
  type: NodeType;
  keywords: string;
}

export interface PlaceGroup {
  value: string;
  items: PlaceOption[];
}

export type TurnDirection = "straight" | "left" | "right";

export interface DirectionStep {
  nodeId: string;
  label: string;
  kind: "start" | "turn" | "arrive";
  direction?: TurnDirection;
  checkpointIndex?: number;
}

export interface RouteLeg {
  floorKey: FloorKey;
  floor: FloorData;
  graph: Graph;
  result: PathResult;
  checkpoints: string[];
  steps: DirectionStep[];
}

export type RoutePlan =
  | {
      kind: "same-place";
      floorKey: FloorKey;
      nodeId: string;
      label: string;
    }
  | {
      kind: "same-floor";
      leg: RouteLeg;
      totalPixels: number;
    }
  | {
      kind: "cross-floor";
      connectorId: string;
      connectorLabel: string;
      connectorType: "lift" | "stairs";
      legs: [RouteLeg, RouteLeg];
      totalPixels: number;
    };
