import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";

const COLUMNS = 13;
const ROWS = 11;
const NODE_COUNT = COLUMNS * ROWS;
const START = 5 * COLUMNS + 1;
const MAP_WIDTH = 640;
const MAP_HEIGHT = 490;

const DESTINATIONS = [
  { id: "trauma", label: "Trauma center", node: 1 * COLUMNS + 11 },
  { id: "shelter", label: "Evacuation shelter", node: 10 * COLUMNS + 11 },
  { id: "assembly", label: "Safe assembly point", node: 10 * COLUMNS + 1 },
] as const;
type DestinationId = (typeof DESTINATIONS)[number]["id"];

interface Road {
  id: string;
  from: number;
  to: number;
  arterial: boolean;
  diagonal: boolean;
}

interface Neighbor {
  node: number;
  road: Road;
}

interface SearchResult {
  path: number[];
  cost: number;
  expanded: number;
  explored: number[];
}

type Algorithm = "astar" | "dijkstra";

const roads: Road[] = [];
for (let row = 0; row < ROWS; row += 1) {
  for (let column = 0; column < COLUMNS; column += 1) {
    const from = row * COLUMNS + column;
    if (column + 1 < COLUMNS) {
      roads.push({
        id: `h-${row}-${column}`,
        from,
        to: from + 1,
        arterial: row % 3 === 0,
        diagonal: false,
      });
    }
    if (row + 1 < ROWS) {
      roads.push({
        id: `v-${row}-${column}`,
        from,
        to: from + COLUMNS,
        arterial: column % 3 === 0,
        diagonal: false,
      });
    }
    if (
      row + 1 < ROWS &&
      column + 1 < COLUMNS &&
      (row + column) % 5 === 0
    ) {
      roads.push({
        id: `d-${row}-${column}`,
        from,
        to: from + COLUMNS + 1,
        arterial: false,
        diagonal: true,
      });
    }
  }
}

const adjacency: Neighbor[][] = Array.from({ length: NODE_COUNT }, () => []);
for (const road of roads) {
  adjacency[road.from].push({ node: road.to, road });
  adjacency[road.to].push({ node: road.from, road });
}

function coordinates(node: number) {
  return {
    x: 26 + (node % COLUMNS) * 47,
    y: 24 + Math.floor(node / COLUMNS) * 42,
  };
}

function isDowntown(node: number) {
  const column = node % COLUMNS;
  const row = Math.floor(node / COLUMNS);
  return column >= 4 && column <= 8 && row >= 3 && row <= 7;
}

function routeCost(road: Road, traffic: boolean) {
  return (
    (road.diagonal ? 1.45 : road.arterial ? 1 : 1.35) +
    (traffic && (isDowntown(road.from) || isDowntown(road.to)) ? 0.85 : 0)
  );
}

function search(
  algorithm: Algorithm,
  goal: number,
  closedRoads: Set<string>,
  traffic: boolean,
): SearchResult {
  const distance = Array<number>(NODE_COUNT).fill(Infinity);
  const previous = Array<number>(NODE_COUNT).fill(-1);
  const settled = Array<boolean>(NODE_COUNT).fill(false);
  const explored: number[] = [];
  const estimate = (node: number) =>
    algorithm === "astar"
      ? Math.max(
          Math.abs((node % COLUMNS) - (goal % COLUMNS)),
          Math.abs(
            Math.floor(node / COLUMNS) - Math.floor(goal / COLUMNS),
          ),
        )
      : 0;
  const queue = [{ node: START, cost: 0, priority: estimate(START) }];
  let expanded = 0;
  distance[START] = 0;

  while (queue.length > 0) {
    queue.sort((a, b) => a.priority - b.priority);
    const current = queue.shift()!;
    if (settled[current.node] || current.cost !== distance[current.node]) continue;
    settled[current.node] = true;
    expanded += 1;
    explored.push(current.node);
    if (current.node === goal) break;

    for (const neighbor of adjacency[current.node]) {
      if (closedRoads.has(neighbor.road.id) || settled[neighbor.node]) continue;
      const nextCost = current.cost + routeCost(neighbor.road, traffic);
      if (nextCost >= distance[neighbor.node]) continue;
      distance[neighbor.node] = nextCost;
      previous[neighbor.node] = current.node;
      queue.push({
        node: neighbor.node,
        cost: nextCost,
        priority: nextCost + estimate(neighbor.node),
      });
    }
  }

  const path: number[] = [];
  if (Number.isFinite(distance[goal])) {
    for (let node = goal; node !== -1; node = previous[node]) {
      path.push(node);
      if (node === START) break;
    }
    path.reverse();
  }
  return { path, cost: distance[goal], expanded, explored };
}

export default function AegisRoutingDemo() {
  const [closedRoads, setClosedRoads] = useState<Set<string>>(new Set());
  const [traffic, setTraffic] = useState(true);
  const [algorithm, setAlgorithm] = useState<Algorithm>("astar");
  const [destinationId, setDestinationId] =
    useState<DestinationId>("shelter");
  const [traceStep, setTraceStep] = useState(0);
  const [results, setResults] = useState<Record<Algorithm, SearchResult> | null>(
    null,
  );
  const destination = DESTINATIONS.find(
    (option) => option.id === destinationId,
  )!;

  const toggleRoad = (id: string) => {
    setClosedRoads((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setResults(null);
    setTraceStep(0);
  };

  const run = () => {
    const next = {
      astar: search("astar", destination.node, closedRoads, traffic),
      dijkstra: search("dijkstra", destination.node, closedRoads, traffic),
    };
    setResults(next);
    setTraceStep(next[algorithm].explored.length);
  };

  const selectAlgorithm = (next: Algorithm) => {
    setAlgorithm(next);
    setTraceStep(results?.[next].explored.length ?? 0);
  };

  const reset = () => {
    setClosedRoads(new Set());
    setTraffic(true);
    setAlgorithm("astar");
    setDestinationId("shelter");
    setResults(null);
    setTraceStep(0);
  };

  const selectedResult = results?.[algorithm];
  const traceComplete =
    selectedResult !== undefined &&
    traceStep >= selectedResult.explored.length;
  const exploredNodes = new Set(
    selectedResult?.explored.slice(0, traceStep) ?? [],
  );
  const routePoints = traceComplete
    ? selectedResult?.path
        .map((node) => {
          const point = coordinates(node);
          return `${point.x},${point.y}`;
        })
        .join(" ")
    : undefined;
  const selectedRoads = new Set<string>();
  if (traceComplete && selectedResult) {
    for (let index = 1; index < selectedResult.path.length; index += 1) {
      const from = selectedResult.path[index - 1];
      const to = selectedResult.path[index];
      const road = adjacency[from].find((item) => item.node === to)?.road;
      if (road) selectedRoads.add(road.id);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-ink/40 pb-4">
        <div>
          <p className="label-mono text-red">
            AEGIS · emergency dispatch network
          </p>
          <p className="mt-1 text-sm text-ink2">
            Set a destination, disrupt the road graph, then inspect how each
            search reaches it.
          </p>
        </div>
        <p className="font-mono text-xs text-ink3">
          Synthetic city grid · {NODE_COUNT} intersections · {roads.length} links
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="label-mono mr-1 text-ink2">Route to</span>
        {DESTINATIONS.map((option) => (
          <button
            key={option.id}
            className={`border-[1.5px] px-3 py-1.5 font-mono text-[11px] ${
              destinationId === option.id
                ? "border-blue bg-blue/10 text-blue"
                : "border-ink/40 text-ink2 hover:border-ink"
            }`}
            aria-pressed={destinationId === option.id}
            onClick={() => {
              setDestinationId(option.id);
              setResults(null);
              setTraceStep(0);
            }}
            data-testid={`aegis-destination-${option.id}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["astar", "A*"],
            ["dijkstra", "Dijkstra"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            className={`border-[1.5px] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] ${
              algorithm === key
                ? "border-red bg-paper2 text-red shadow-hard-sm"
                : "border-ink/40 text-ink2 hover:border-ink"
            }`}
            aria-pressed={algorithm === key}
            onClick={() => selectAlgorithm(key)}
            data-testid={`aegis-algorithm-${key}`}
          >
            {label}
          </button>
        ))}
        <label className="flex items-center gap-2 px-2 font-mono text-xs text-ink2">
          <input
            type="checkbox"
            checked={traffic}
            onChange={(event) => {
              setTraffic(event.target.checked);
              setResults(null);
              setTraceStep(0);
            }}
            data-testid="aegis-traffic-toggle"
          />
          Downtown congestion
        </label>
        <div className="ml-auto flex gap-2">
          <button
            className="btn-ink flex items-center gap-1.5 !px-3 !py-1.5"
            onClick={run}
            data-testid="aegis-run-btn"
          >
            <Play className="h-3.5 w-3.5 text-accent" />
            Compare routes
          </button>
          <button
            className="btn-outline flex items-center gap-1.5 !px-3 !py-1.5"
            onClick={reset}
            data-testid="aegis-reset-btn"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <p className="font-mono text-xs text-ink2">
        Select any street on the map to close it; select it again to reopen.
        Red dashed streets are closed.
        {closedRoads.size > 0 && ` ${closedRoads.size} closure${closedRoads.size === 1 ? "" : "s"} active.`}
      </p>

      <p
        className="border-l-2 border-blue bg-blue/5 px-3 py-2 text-sm leading-relaxed text-ink2"
        data-testid="aegis-search-explanation"
      >
        With the same road costs, both methods should find an optimal route with
        the same total cost. Dijkstra expands outward by cost-so-far; A* adds a
        lower-bound estimate of the remaining distance, so its search usually
        reaches the destination after exploring fewer intersections.
      </p>

      <div className="overflow-x-auto border-[1.5px] border-ink bg-paper2/50 p-2 shadow-hard-sm">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="min-w-[640px] w-full"
          role="group"
          aria-label="Interactive emergency response road map"
          data-testid="aegis-map"
        >
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#f7f5ed" />
          <rect
            x="214"
            y="150"
            width="188"
            height="168"
            rx="8"
            fill={traffic ? "#d29b33" : "#315a71"}
            opacity={traffic ? ".12" : ".045"}
            stroke={traffic ? "#b87716" : "#315a71"}
            strokeDasharray="5 6"
            pointerEvents="none"
          />
          <text
            x="308"
            y="166"
            textAnchor="middle"
            fontSize="9"
            fill="#6c5a37"
            pointerEvents="none"
          >
            {traffic ? "CONGESTED DISTRICT" : "CENTRAL DISTRICT"}
          </text>
          {roads.map((road) => {
            const from = coordinates(road.from);
            const to = coordinates(road.to);
            const closed = closedRoads.has(road.id);
            const onRoute = selectedRoads.has(road.id);
            return (
              <g
                key={road.id}
                role="button"
                tabIndex={0}
                aria-label={`${closed ? "Reopen" : "Close"} road ${road.id}`}
                aria-pressed={closed}
                onClick={() => toggleRoad(road.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleRoad(road.id);
                  }
                }}
                data-testid={`aegis-road-${road.id}`}
              >
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="transparent"
                  strokeWidth="14"
                  pointerEvents="stroke"
                />
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={
                    closed ? "#a83d29" : onRoute ? "#d29b33" : "#b9b4a8"
                  }
                  strokeWidth={closed ? 4 : onRoute ? 5 : road.arterial ? 3 : 2}
                  strokeDasharray={closed ? "5 4" : undefined}
                  pointerEvents="none"
                />
              </g>
            );
          })}
          {routePoints && selectedResult?.path.length ? (
            <polyline
              points={routePoints}
              fill="none"
              stroke="#b87716"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity=".8"
              pointerEvents="none"
            />
          ) : null}
          {Array.from({ length: NODE_COUNT }, (_, node) => {
            const point = coordinates(node);
            const isStart = node === START;
            const isFacility = DESTINATIONS.some(
              (option) => option.node === node,
            );
            const wasExplored = exploredNodes.has(node);
            return (
              <g key={node} pointerEvents="none">
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isStart || isFacility ? 7 : wasExplored ? 5 : 3.5}
                  fill={
                    isStart
                      ? "#b83b2c"
                      : wasExplored
                        ? algorithm === "astar"
                          ? "#91b5a2"
                          : "#d4ad7c"
                        : "#faf8f0"
                  }
                  stroke={isStart || isFacility ? "#faf8f0" : "#777267"}
                  strokeWidth="1.5"
                />
                {isStart ? (
                  <text
                    x={point.x}
                    y={point.y - 13}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#171612"
                  >
                    RESPONSE HQ
                  </text>
                ) : null}
              </g>
            );
          })}
          {DESTINATIONS.map((option) => {
            const point = coordinates(option.node);
            const active = option.id === destinationId;
            return (
              <g key={option.id} pointerEvents="none" opacity={active ? 1 : 0.55}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={active ? 8 : 5}
                  fill={active ? "#315a71" : "#e5d8bb"}
                  stroke="#faf8f0"
                  strokeWidth="2"
                />
                <text
                  x={point.x}
                  y={point.y - 13}
                  textAnchor="middle"
                  fontSize="8"
                  fill="#171612"
                >
                  {option.label.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-ink2">
        <span className="flex items-center gap-1.5">
          <i className="h-2.5 w-2.5 rounded-full bg-[#91b5a2]" />
          A* explored
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-2.5 w-2.5 rounded-full bg-[#d4ad7c]" />
          Dijkstra explored
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-1 w-4 bg-[#b87716]" />
          selected optimal route
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-1 w-4 border-t-2 border-dashed border-red" />
          closed street
        </span>
      </div>

      {selectedResult && (
        <>
          <div className="space-y-2 border-[1.5px] border-ink/30 bg-paper p-4">
            <label
              htmlFor="aegis-trace-step"
              className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-ink"
            >
              <span>Search trace · {algorithm === "astar" ? "A*" : "Dijkstra"}</span>
              <span>
                {traceStep} / {selectedResult.explored.length} intersections
              </span>
            </label>
            <input
              id="aegis-trace-step"
              type="range"
              min="0"
              max={selectedResult.explored.length}
              value={traceStep}
              onChange={(event) => setTraceStep(Number(event.target.value))}
              className="w-full accent-blue"
              aria-valuetext={`${traceStep} of ${selectedResult.explored.length} intersections explored`}
              data-testid="aegis-trace-step"
            />
            <p className="text-xs leading-relaxed text-ink2">
              Scrub the settled-node order. The selected algorithm’s search
              footprint is highlighted on the map; the route appears when the
              destination is reached.
            </p>
          </div>

          <div
            className="grid gap-3 border-[1.5px] border-ink/30 bg-paper p-4 font-mono text-xs md:grid-cols-2"
            data-testid="aegis-stats"
            aria-live="polite"
          >
            {(["astar", "dijkstra"] as const).map((key) => {
              const result = results[key];
              const label = key === "astar" ? "A*" : "Dijkstra";
              return (
                <div
                  key={key}
                  className={`space-y-1 ${algorithm === key ? "text-ink" : "text-ink2"}`}
                  data-testid={`aegis-result-${key}`}
                >
                  <strong>{label}</strong>
                  {result.path.length > 0 ? (
                    <>
                      <p>Optimal travel cost: {result.cost.toFixed(2)} units</p>
                      <p>Intersections expanded: {result.expanded}</p>
                      <p>Route length: {result.path.length - 1} streets</p>
                    </>
                  ) : (
                    <p>No route available with these closures.</p>
                  )}
                </div>
              );
            })}
          </div>
          <p className="font-mono text-xs text-ink2" data-testid="aegis-result-note">
            Destination: {destination.label}. These counts come from this
            portfolio’s synthetic graph—not a benchmark of the AEGIS engine.
          </p>
        </>
      )}
    </div>
  );
}
