import type { CSSProperties } from "react";

/** Original ink geometry. No reference image, lettering or path is embedded. */
export function InkFilters() {
  return (
    <svg width="0" height="0" className="ink-defs" aria-hidden="true">
      <defs>
        {[5, 27, 51].map((seed, i) => (
          <filter
            key={seed}
            id={`paper-boil-${i}`}
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.013"
              numOctaves="2"
              seed={seed}
              result="grain"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="grain"
              scale="7"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
export function InkFrame({
  variant = 0,
  className = "",
}: {
  variant?: number;
  className?: string;
}) {
  const p = (x: number, y: number, i: number) =>
    `${(x + Math.sin(i * 0.83 + variant) * 0.75).toFixed(2)},${(y + Math.cos(i * 0.97 + variant) * 0.65).toFixed(2)}`;
  const points = [
    ...Array.from({ length: 17 }, (_, i) => p(10 + i * 17.5, 10, i)),
    ...Array.from({ length: 17 }, (_, i) => p(290, 10 + i * 17.5, i + 17)),
    ...Array.from({ length: 17 }, (_, i) => p(290 - i * 17.5, 290, i + 34)),
    ...Array.from({ length: 17 }, (_, i) => p(10, 290 - i * 17.5, i + 51)),
  ];
  return (
    <svg
      className={`ink-frame ${className}`}
      viewBox="0 0 300 300"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={[...points, points[0]].join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <polyline
        points={[...points, points[0]].join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth=".55"
        opacity=".4"
        transform="translate(.8 -.5)"
      />
    </svg>
  );
}
export function InkArrow({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 70"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M8 53C43 55 75 44 99 17M87 20l14-8-3 17" />
      <path d="M12 55C49 57 74 43 100 15" opacity=".45" />
    </svg>
  );
}
export function InkClose() {
  return (
    <svg viewBox="0 0 54 54" aria-hidden="true">
      <path
        d="M7 7L47 5 49 46 9 49ZM18 17l20 20M37 17L19 37"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
      />
    </svg>
  );
}
const projectNames = [
  "QUERY PLANNING",
  "LOCAL OBSERVABILITY",
  "FAULT-TOLERANT STREAMING",
  "ORDER LIFECYCLE",
  "QUANTITATIVE RISK",
  "WAREHOUSE ROUTING",
  "WORKPLACE SAFETY",
  "EMERGENCY DISPATCH",
] as const;

const projectFlows: ReadonlyArray<ReadonlyArray<readonly [string, string]>> = [
  [["EXPLAIN", "PLAN"], ["GRAPH", "ENCODER"], ["CANDIDATE", "RANKER"], ["ONNX", "INFERENCE"]],
  [["OTLP", "GATEWAY"], ["DURABLE", "WAL"], ["PARQUET", "COMPACTION"], ["DUCKDB", "QUERIES"]],
  [["HTTP", "INGEST"], ["KAFKA", "PARTITIONS"], ["GO", "WORKERS"], ["DLQ", "RE-DRIVE"]],
  [["FIX", "ORDER"], ["PRE-TRADE", "RISK"], ["OMS", "STATE"], ["OUTBOX", "EVENT"]],
  [["FACTOR", "PANEL"], ["WALK-FORWARD", "VALIDATION"], ["HMM", "REGIME"], ["CUDA", "RISK"]],
  [["WAREHOUSE", "GRID"], ["NATIVE", "A*"], ["PICK", "STOPS"], ["TOUR", "CACHE"]],
  [["PPE", "DETECT"], ["PERSON", "TRACK"], ["FOOT-POINT", "GEOFENCE"], ["ALERT", "COOLDOWN"]],
  [["CITY", "SCENARIO"], ["CSR", "GRAPH"], ["A* / DIJKSTRA", "WORKER"], ["SAFE", "ROUTE"]],
];

function ArchitectureDrawing({ kind }: { kind: number }) {
  const steps = projectFlows[kind] ?? projectFlows[0];
  const count = steps.length;
  const width = count === 3 ? 100 : 76;
  const gap = count === 3 ? 20 : 13;
  const start = (400 - count * width - (count - 1) * gap) / 2;
  return (
    <g>
      <text x="30" y="92" className="art-text art-text-accent">
        SYSTEM PATH / {String(kind + 1).padStart(2, "0")}
      </text>
      <path d="M30 108h340" className="art-soft" />
      {steps.map(([first, second], index) => {
        const x = start + index * (width + gap);
        const center = x + width / 2;
        return (
          <g key={first}>
            <rect
              x={x}
              y="143"
              width={width}
              height="103"
              rx="3"
              className={index === count - 1 ? "art-panel art-panel-accent" : "art-panel"}
            />
            <circle
              cx={center}
              cy="163"
              r="4"
              className="art-accent-fill"
            />
            <text x={center} y="194" textAnchor="middle" className="art-text">
              <tspan x={center}>{first}</tspan>
              <tspan x={center} dy="15">{second}</tspan>
            </text>
            <path d={`M${x + 17} 222h${width - 34}`} className="art-soft" />
            {index < count - 1 && (
              <path
                d={`M${x + width + 3} 194h${gap - 6}m${gap - 13} -4 4 4-4 4`}
                className="art-accent"
              />
            )}
          </g>
        );
      })}
      <path d="M30 276h340" className="art-soft" />
      <text x="30" y="300" className="art-text">
        OBSERVABLE BOUNDARIES / EXPLICIT HANDOFFS
      </text>
    </g>
  );
}

function EvidenceDrawing({ kind }: { kind: number }) {
  if (kind === 0) {
    return (
      <g>
        <path d="M54 292V118h292M54 244h292M54 196h292M54 148h292" className="art-soft" />
        <path d="M72 254c33-5 41-36 70-41s37 13 61-12 33-55 63-58 43 2 65-22" className="art-accent" strokeWidth="3" />
        <path d="M72 272c37-14 52-28 79-31s47-7 69-22 49-36 111-45" className="art-line" />
        {[[72, 254], [142, 213], [203, 201], [266, 143], [331, 121]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="5" className="art-accent-fill" />
        ))}
        <path d="M270 91v201" className="art-accent art-dash" />
        <text x="54" y="82" className="art-text">PLAN RANK / HELD-OUT TEMPLATE</text>
        <text x="283" y="315" className="art-text art-text-accent">TOP CANDIDATE</text>
      </g>
    );
  }
  if (kind === 1) {
    return (
      <g>
        <path d="M50 292V112h298M50 247h298M50 202h298M50 157h298" className="art-soft" />
        <path d="M68 254h23v-35h23v19h23v-73h23v34h23v-64h23v51h23v-83h23v105h23v-46h23v31h23v-62h23" className="art-accent" strokeWidth="2.5" />
        <path d="M68 274h253" className="art-line" />
        {[74, 106, 138, 170, 202, 234, 266, 298, 330].map((x, index) => (
          <circle key={x} cx={x} cy={274} r={index % 3 === 0 ? 4 : 2.5} className={index % 3 === 0 ? "art-accent-fill" : "art-fill"} />
        ))}
        <text x="50" y="82" className="art-text">SPAN ARRIVAL / DURABLE WRITE / QUERY</text>
        <text x="282" y="315" className="art-text art-text-accent">WAL → COLUMNAR</text>
      </g>
    );
  }
  if (kind === 2) {
    return (
      <g>
        <text x="44" y="82" className="art-text">PARTITION REPLAY / FAILURE ISOLATION</text>
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <path d={`M50 ${130 + row * 38}h160`} className="art-soft" />
            {[0, 1, 2, 3, 4].map((point) => (
              <circle
                key={point}
                cx={68 + point * 31}
                cy={130 + row * 38}
                r={point === 4 && row === 2 ? 5 : 3}
                className={point === 4 && row === 2 ? "art-accent-fill" : "art-fill"}
              />
            ))}
          </g>
        ))}
        <path d="M218 128v106m30-106v106m-15-106v106" className="art-line" />
        <path d="M214 265h49" className="art-accent" />
        <rect x="286" y="121" width="68" height="58" rx="3" className="art-panel" />
        <path d="M298 140h44m-44 12h32m-32 12h38" className="art-line" />
        <rect x="286" y="213" width="68" height="50" rx="3" className="art-panel art-panel-accent" />
        <path d="M300 230h39m-39 13h26" className="art-accent" />
        <text x="49" y="306" className="art-text art-text-accent">ORDERED STREAM</text>
        <text x="279" y="292" className="art-text">DLQ</text>
      </g>
    );
  }
  if (kind === 3) {
    return (
      <g>
        <path d="M40 112h140M40 154h140M40 196h140M40 238h140" className="art-soft" />
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <rect x="50" y={102 + row * 42} width={30 + row * 16} height="20" className="art-accent-fill" opacity=".72" />
            <rect x={180 - row * 12} y={102 + row * 42} width={25 + row * 16} height="20" className="art-fill" opacity=".35" />
          </g>
        ))}
        <path d="M224 124h52v52h-52zM303 124h52v52h-52zM276 150h27m-9-8 9 8-9 8M250 176v43h79v-43" className="art-line" />
        <circle cx="250" cy="125" r="8" className="art-accent-fill" />
        <circle cx="329" cy="125" r="8" className="art-fill" />
        <rect x="226" y="234" width="130" height="38" rx="3" className="art-panel art-panel-accent" />
        <path d="M244 253h90" className="art-accent" />
        <text x="50" y="82" className="art-text">BID DEPTH</text>
        <text x="218" y="306" className="art-text">RISK → OMS → OUTBOX</text>
      </g>
    );
  }
  if (kind === 4) {
    return (
      <g>
        <path d="M40 292V108h320M40 246h320M40 200h320M40 154h320" className="art-soft" />
        {Array.from({ length: 17 }, (_, index) => {
          const x = 56 + index * 17;
          const height = 14 + Math.sin(index * 0.72) * 10 + Math.cos(index * 0.31) * 18;
          return (
            <rect
              key={x}
              x={x}
              y={290 - Math.max(9, height)}
              width="9"
              height={Math.max(9, height)}
              className={index > 12 ? "art-accent-fill" : "art-fill"}
              opacity={index > 12 ? ".76" : ".35"}
            />
          );
        })}
        <path d="M274 113v179M255 146h38m-38 7h38" className="art-accent art-dash" />
        <path d="M54 268c36-7 60-26 91-37s55-10 77-37 34-48 61-58" className="art-line" />
        <text x="42" y="82" className="art-text">SIMULATED RETURN DISTRIBUTION</text>
        <text x="282" y="315" className="art-text art-text-accent">TAIL RISK</text>
      </g>
    );
  }
  if (kind === 5) {
    return (
      <g>
        <path d="M42 110h316M42 155h316M42 200h316M42 245h316M42 290h316M76 90v218m54-218v218m54-218v218m54-218v218m54-218v218m54-218v218" className="art-soft" />
        <path d="M98 110v90h86v45h108v-90h-54v-45" className="art-accent" strokeWidth="4" />
        <path d="M98 110v90h86v45h108v-90" className="art-dash" />
        <rect x="150" y="109" width="35" height="37" rx="2" className="art-fill" opacity=".28" />
        <rect x="206" y="201" width="34" height="39" rx="2" className="art-fill" opacity=".28" />
        <circle cx="98" cy="110" r="8" className="art-accent-fill" />
        <circle cx="292" cy="155" r="9" className="art-accent-fill" />
        <path d="M292 155v-27m-6 8 6-8 6 8" className="art-accent" />
        <text x="44" y="80" className="art-text">PICK PATH / AISLE CONSTRAINTS</text>
        <text x="44" y="324" className="art-text art-text-accent">A* ROUTE → OPTIMIZED PICK TOUR</text>
      </g>
    );
  }
  if (kind === 6) {
    return (
      <g>
        <path d="M38 92h324v181H38z" className="art-line" />
        <path d="M54 107h292v151H54z" className="art-soft" />
        <rect x="129" y="116" width="88" height="132" rx="2" className="art-accent art-dash" />
        <circle cx="174" cy="145" r="14" className="art-line" />
        <path d="M174 160v48m0-32-22 22m22-22 19 18m-19 14-17 33m17-33 20 33" className="art-line" />
        <path d="m77 194 40-32 35 21-14 48-45 14-28-24z" className="art-accent art-dash" />
        <circle cx="174" cy="239" r="5" className="art-accent-fill" />
        <path d="M174 239v30m-5-7 5 7 5-7" className="art-accent" />
        <rect x="258" y="126" width="72" height="44" rx="3" className="art-panel art-panel-accent" />
        <path d="M272 147h43m-33-8v16" className="art-accent" />
        <path d="M42 298h316" className="art-soft" />
        <circle cx="100" cy="298" r="4" className="art-accent-fill" />
        <circle cx="194" cy="298" r="4" className="art-fill" />
        <circle cx="290" cy="298" r="4" className="art-fill" />
        <text x="42" y="326" className="art-text">DETECT → TRACK → FOOT-POINT ALERT</text>
      </g>
    );
  }
  return (
    <g>
      <path d="M35 88h330M35 132h330M35 176h330M35 220h330M35 264h330M78 70v220m55-220v220m55-220v220m55-220v220m55-220v220m55-220v220" className="art-soft" />
      <path d="M78 264 133 220 188 176 243 176 298 132 353 88" className="art-accent" strokeWidth="4" />
      <path d="M188 176 243 220 298 220 353 264" className="art-line art-dash" />
      {[ [78, 264], [133, 220], [188, 176], [243, 176], [298, 132], [353, 88] ].map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={index === 0 || index === 5 ? 8 : 5} className={index === 0 || index === 5 ? "art-accent-fill" : "art-fill"} />
      ))}
      <path d="m229 164 14 12-14 12" className="art-accent" />
      <path d="M300 119l-9 9m9-9 9 9m-9-9v18" className="art-line" />
      <text x="38" y="324" className="art-text art-text-accent">CLOSED ROAD / LIVE RE-ROUTE</text>
    </g>
  );
}

function ProjectScene({ kind }: { kind: number }) {
  if (kind === 0) {
    return (
      <g>
        <text x="34" y="78" className="art-text">QUERY PLAN GRAPH</text>
        <path d="M104 120 68 178m36-58 43 58M68 194l-20 50m20-50 37 50m43-50-25 50m25-50 36 50" className="art-line" />
        <rect x="78" y="99" width="52" height="39" rx="3" className="art-panel art-panel-accent" />
        <text x="104" y="123" textAnchor="middle" className="art-text">JOIN</text>
        {[ [48, 179], [151, 179], [48, 249], [105, 249], [129, 249], [188, 249] ].map(([x, y], index) => (
          <g key={index}>
            <circle cx={x} cy={y} r={index < 2 ? 17 : 12} className={index === 0 ? "art-accent" : "art-line"} />
            {index >= 2 && <circle cx={x} cy={y} r="3" className="art-accent-fill" />}
          </g>
        ))}
        <path d="M222 112v166M230 112v166" className="art-soft" />
        <path d="M258 139h89m-89 41h66m-66 41h48m-48 41h35" className="art-line" />
        <path d="M258 139h66" className="art-accent" strokeWidth="4" />
        <circle cx="337" cy="139" r="7" className="art-accent-fill" />
        <text x="258" y="113" className="art-text">RANKED PLANS</text>
        <text x="34" y="313" className="art-text art-text-accent">GRAPH FEATURES → PLAN CHOICE</text>
      </g>
    );
  }
  if (kind === 1) {
    return (
      <g>
        <text x="34" y="78" className="art-text">LOCAL TRACE PIPELINE</text>
        <path d="M48 124h78v63H48zM161 108h70v95h-70zM266 124h91v63h-91z" className="art-line" />
        <path d="M59 139h42m-42 13h53m-53 13h35m-35 13h49" className="art-accent" />
        <path d="M176 127h39m-39 16h39m-39 16h39m-39 16h39" className="art-line" />
        <path d="M281 143h58m-58 14h58m-58 14h41" className="art-line" />
        <path d="M126 156h35m-10-8 10 8-10 8m70-8h45m-10-8 10 8-10 8" className="art-accent" />
        <path d="M195 204v39m-48 0h96m-96 0v30m96-30v30" className="art-soft" />
        <rect x="137" y="273" width="41" height="27" className="art-panel" />
        <rect x="189" y="273" width="54" height="27" className="art-panel art-panel-accent" />
        <text x="157" y="291" textAnchor="middle" className="art-text">RAG</text>
        <text x="216" y="291" textAnchor="middle" className="art-text">GUARDRAIL</text>
        <text x="57" y="225" className="art-text">OTLP</text>
        <text x="174" y="225" className="art-text">WAL</text>
        <text x="286" y="225" className="art-text">QUERY</text>
      </g>
    );
  }
  if (kind === 2) {
    return (
      <g>
        <text x="34" y="78" className="art-text">PARTITIONED FEATURE STREAM</text>
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <rect x="38" y={103 + row * 42} width="174" height="30" rx="2" className="art-panel" />
            <path d={`M54 ${118 + row * 42}h18m12 0h18m12 0h18m12 0h18`} className={row === 2 ? "art-accent" : "art-line"} />
          </g>
        ))}
        <path d="M219 166h27m-8-8 8 8-8 8" className="art-accent" />
        <rect x="251" y="112" width="64" height="108" rx="3" className="art-panel art-panel-accent" />
        <circle cx="270" cy="135" r="5" className="art-accent-fill" />
        <circle cx="296" cy="135" r="5" className="art-fill" />
        <circle cx="270" cy="165" r="5" className="art-fill" />
        <circle cx="296" cy="165" r="5" className="art-accent-fill" />
        <circle cx="270" cy="195" r="5" className="art-fill" />
        <circle cx="296" cy="195" r="5" className="art-fill" />
        <path d="M316 167h31v68h-31" className="art-accent art-dash" />
        <path d="M328 180h17m-17 14h17m-17 14h11" className="art-accent" />
        <text x="252" y="252" className="art-text">WORKERS</text>
        <text x="38" y="316" className="art-text art-text-accent">ORDERED PARTITIONS / ISOLATED DLQ</text>
      </g>
    );
  }
  if (kind === 3) {
    return (
      <g>
        <text x="36" y="78" className="art-text">DETERMINISTIC ORDER STATE</text>
        <path d="M61 169h66m-14-9 14 9-14 9m81 0h66m-14-9 14 9-14 9" className="art-accent" />
        <rect x="36" y="135" width="75" height="68" rx="4" className="art-panel" />
        <rect x="127" y="135" width="81" height="68" rx="4" className="art-panel art-panel-accent" />
        <rect x="244" y="135" width="81" height="68" rx="4" className="art-panel" />
        <text x="73" y="172" textAnchor="middle" className="art-text">NEW</text>
        <text x="167" y="166" textAnchor="middle" className="art-text"><tspan x="167">RISK</tspan><tspan x="167" dy="14">CHECK</tspan></text>
        <text x="284" y="172" textAnchor="middle" className="art-text">FILLED</text>
        <path d="M284 204v35H85v-35m-8 9 8-9 8 9" className="art-line" />
        <rect x="91" y="255" width="193" height="37" rx="3" className="art-panel art-panel-accent" />
        <path d="M111 274h152" className="art-accent" />
        <text x="38" y="316" className="art-text">IDEMPOTENT OUTBOX / EVENT REPLAY</text>
      </g>
    );
  }
  if (kind === 4) {
    return (
      <g>
        <text x="34" y="78" className="art-text">CROSS-SECTIONAL SIGNAL → RISK</text>
        <path d="M45 269V117h146M219 269V117h145" className="art-soft" />
        {[[62, 220], [76, 196], [89, 231], [102, 171], [117, 207], [132, 156], [146, 188], [161, 142], [174, 178]].map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r="4" className={index > 5 ? "art-accent-fill" : "art-fill"} />
        ))}
        <path d="M230 252c21-3 29-19 45-25s22-2 34-20 20-40 44-50" className="art-accent" />
        <path d="M230 259c38-4 54-22 74-43s28-38 48-50" className="art-line" />
        <path d="M324 117v152" className="art-accent art-dash" />
        <path d="M45 286h146m28 0h145" className="art-line" />
        <text x="48" y="307" className="art-text">FACTOR RANK</text>
        <text x="230" y="307" className="art-text">TAIL SCENARIOS</text>
      </g>
    );
  }
  if (kind === 5) {
    return (
      <g>
        <text x="34" y="78" className="art-text">WAREHOUSE / PICK-BATCH PLAN</text>
        <path d="M51 112v175m49-175v175m49-175v175m49-175v175m49-175v175m49-175v175m49-175v175" className="art-soft" />
        {[0, 1, 2, 3, 4].map((row) => (
          <g key={row}>
            <rect x="62" y={121 + row * 31} width="28" height="20" className="art-fill" opacity=".25" />
            <rect x="111" y={121 + row * 31} width="28" height="20" className="art-fill" opacity=".25" />
            <rect x="160" y={121 + row * 31} width="28" height="20" className="art-fill" opacity=".25" />
            <rect x="258" y={121 + row * 31} width="28" height="20" className="art-fill" opacity=".25" />
          </g>
        ))}
        <path d="M51 272h49v-31h49v-62h49v62h49v-93h49v-31" className="art-accent" strokeWidth="3.5" />
        <circle cx="51" cy="272" r="7" className="art-accent-fill" />
        {[ [100, 241], [149, 179], [247, 241], [296, 148] ].map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r="4" className="art-accent-fill" />
        ))}
        <path d="M346 91v40m-7-10 7 10 7-10" className="art-accent" />
        <text x="55" y="316" className="art-text">A* GRID → EXACT / HEURISTIC TOUR</text>
      </g>
    );
  }
  if (kind === 6) {
    return (
      <g>
        <text x="34" y="78" className="art-text">CAMERA FRAME / GROUND-PLANE CHECK</text>
        <path d="M41 101h205v162H41z" className="art-line" />
        <path d="M53 113h181v137H53z" className="art-soft" />
        <rect x="115" y="124" width="70" height="122" className="art-accent art-dash" />
        <circle cx="150" cy="145" r="12" className="art-line" />
        <path d="M150 157v43m0-28-18 17m18-17 17 16m-17 12-15 39m15-39 17 39" className="art-line" />
        <path d="m60 203 38-31 31 16-13 47-42 11-27-20z" className="art-accent art-dash" />
        <circle cx="150" cy="243" r="5" className="art-accent-fill" />
        <path d="M246 150h48l28 22-18 37h-58z" className="art-panel art-panel-accent" />
        <path d="M259 169h39m-39 15h26" className="art-accent" />
        <path d="M45 291h310m15-7 8 7-8 7" className="art-line" />
        <circle cx="98" cy="291" r="4" className="art-fill" />
        <circle cx="204" cy="291" r="5" className="art-accent-fill" />
        <circle cx="311" cy="291" r="4" className="art-fill" />
        <text x="45" y="321" className="art-text">BOUNDARY HIT ONLY WHEN FEET ENTER</text>
      </g>
    );
  }
  return (
    <g>
      <text x="34" y="78" className="art-text">CITY GRAPH / DISRUPTED ROADS</text>
      <path d="M49 103h302M49 150h302M49 197h302M49 244h302M49 291h302M88 92v209m58-209v209m58-209v209m58-209v209m58-209v209" className="art-soft" />
      <path d="M88 291v-47h58v-47h58v-47h58v-47h58" className="art-accent" strokeWidth="4" />
      <path d="M204 197h58v47h58v47" className="art-line art-dash" />
      <circle cx="88" cy="291" r="8" className="art-accent-fill" />
      <circle cx="320" cy="103" r="9" className="art-accent-fill" />
      <path d="M204 188l18 18m0-18-18 18" className="art-line" />
      <path d="M308 101h24m-12-12v24" className="art-line" />
      <text x="46" y="322" className="art-text art-text-accent">CLOSED EDGE / RECOMPUTED ROUTE</text>
    </g>
  );
}

export function ProjectDrawing({
  kind = 0,
  variant = 0,
}: {
  kind?: number;
  variant?: number;
}) {
  const safeKind = Math.max(0, Math.min(kind, projectNames.length - 1));
  const scene =
    variant === 1 ? (
      <ArchitectureDrawing kind={safeKind} />
    ) : variant === 2 ? (
      <EvidenceDrawing kind={safeKind} />
    ) : (
      <ProjectScene kind={safeKind} />
    );
  const view =
    variant === 1
      ? "ARCHITECTURE"
      : variant === 2
        ? "EVIDENCE"
        : "SYSTEM SKETCH";
  return (
    <svg
      viewBox="0 0 400 360"
      className={`project-drawing project-art--${safeKind}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <text x="30" y="38" className="art-text art-text-accent">
        {projectNames[safeKind]}
      </text>
      <text x="370" y="38" textAnchor="end" className="art-text">
        {view} / {String(safeKind + 1).padStart(2, "0")}
      </text>
      <path d="M28 51h344" className="art-soft" />
      {scene}
    </svg>
  );
}
export const paperStyle = (
  x: number,
  y: number,
  w: number,
  r: number,
): CSSProperties => ({
  left: `${x * 100}%`,
  top: `${y * 100}cqw`,
  width: `${w * 100}%`,
  transform: `rotate(${r}deg)`,
});
