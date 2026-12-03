import type {
  DirectionStep,
  FloorData,
  Graph,
  PathResult,
  PlaceNode,
  TurnDirection,
} from "./types";

export function buildGraph(floor: FloorData): Graph {
  const nodes: Graph["nodes"] = {};
  const adjacency: Graph["adjacency"] = {};

  for (const [id, label, type, subtype, x, y] of floor.nodes) {
    nodes[id] = { id, label, type, subtype, x, y };
    adjacency[id] = [];
  }

  for (const [from, to, weight] of floor.edges) {
    if (!nodes[from] || !nodes[to]) {
      throw new Error(`Unknown node in edge: ${from} → ${to}`);
    }
    adjacency[from].push({ to, weight });
    adjacency[to].push({ to: from, weight });
  }
  return { nodes, adjacency };
}

export function findPath(
  graph: Graph,
  start: string,
  end: string,
): PathResult | null {
  if (!graph.nodes[start] || !graph.nodes[end]) return null;
  const distances = new Map<string, number>([[start, 0]]);
  const previous = new Map<string, string>();
  const queue: [number, string][] = [[0, start]];

  const push = (item: [number, string]) => {
    let i = queue.push(item) - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (queue[parent][0] <= item[0]) break;
      queue[i] = queue[parent];
      i = parent;
    }
    queue[i] = item;
  };

  const pop = (): [number, string] => {
    const first = queue[0];
    const last = queue.pop()!;
    if (queue.length) {
      let i = 0;
      while (i * 2 + 1 < queue.length) {
        const left = i * 2 + 1;
        const right = left + 1;
        const child =
          right < queue.length && queue[right][0] < queue[left][0]
            ? right
            : left;
        if (queue[child][0] >= last[0]) break;
        queue[i] = queue[child];
        i = child;
      }
      queue[i] = last;
    }
    return first;
  };

  while (queue.length) {
    const [cost, current] = pop();
    if (cost !== distances.get(current)) continue;
    if (current === end) break;
    for (const edge of graph.adjacency[current]) {
      const nextCost = cost + edge.weight;
      if (nextCost < (distances.get(edge.to) ?? Infinity)) {
        distances.set(edge.to, nextCost);
        previous.set(edge.to, current);
        push([nextCost, edge.to]);
      }
    }
  }

  const pixels = distances.get(end);
  if (pixels === undefined) return null;
  const path = [end];
  let cursor = end;
  while (cursor !== start) {
    const parent = previous.get(cursor);
    if (!parent) return null;
    path.push(parent);
    cursor = parent;
  }
  path.reverse();
  return { path, pixels };
}

export function getTurnDirection(
  nodes: Graph["nodes"],
  a: string,
  b: string,
  c: string,
): TurnDirection {
  const first = nodes[a];
  const middle = nodes[b];
  const last = nodes[c];
  const cross =
    (middle.x - first.x) * (last.y - middle.y) -
    (middle.y - first.y) * (last.x - middle.x);
  const dot =
    (middle.x - first.x) * (last.x - middle.x) +
    (middle.y - first.y) * (last.y - middle.y);
  const angle = (Math.atan2(cross, dot) * 180) / Math.PI;
  return Math.abs(angle) < 30 ? "straight" : angle > 0 ? "right" : "left";
}

export function routeCheckpoints(graph: Graph, path: string[]): string[] {
  return path.filter(
    (id, index) =>
      index > 0 &&
      (index === path.length - 1 ||
        getTurnDirection(graph.nodes, path[index - 1], id, path[index + 1]) !==
          "straight"),
  );
}

function formatCorridorLabel(node: PlaceNode): string {
  if (node.id.startsWith("AT_")) return "Central Atrium";
  if (node.id.startsWith("W_")) return "West Corridor";
  if (node.id.startsWith("E_") || node.id.startsWith("V3_")) {
    return "East Corridor";
  }
  if (node.id.startsWith("TR_")) return "North-East Corridor";
  if (node.id.startsWith("T_")) return "North-West Corridor";
  if (node.id.startsWith("BR_")) return "South-East Corridor";
  if (node.id.startsWith("B_")) return "South-West Corridor";
  if (node.id.startsWith("IL_") || node.id.startsWith("IR_")) {
    return "Inner Corridor";
  }
  if (node.id.startsWith("V1_") || node.id.startsWith("V2_")) {
    return "East Wing Corridor";
  }
  return node.label;
}

export function routeDirections(
  graph: Graph,
  path: string[],
  names: Record<string, string>,
): DirectionStep[] {
  if (path.length === 0) return [];
  const resolveLabel = (id: string) => {
    const node = graph.nodes[id];
    if (node.type !== "corridor") return names[id] ?? node.label;
    return formatCorridorLabel(node);
  };

  const steps: DirectionStep[] = [
    {
      nodeId: path[0],
      label: resolveLabel(path[0]),
      kind: "start",
    },
  ];

  let turnCount = 0;
  for (let i = 1; i < path.length; i++) {
    const id = path[i];
    if (i === path.length - 1) {
      steps.push({
        nodeId: id,
        label: resolveLabel(id),
        kind: "arrive",
        checkpointIndex: turnCount + 1,
      });
      continue;
    }

    const direction = getTurnDirection(
      graph.nodes,
      path[i - 1],
      id,
      path[i + 1],
    );
    if (direction !== "straight") {
      turnCount += 1;
      steps.push({
        nodeId: id,
        label: resolveLabel(id),
        kind: "turn",
        direction,
        checkpointIndex: turnCount,
      });
    }
  }

  return steps;
}
