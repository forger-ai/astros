import { Tooltip } from "@mui/material";
import type { ChartOut, Planet } from "../api/types";
import {
  ASPECT_MEANINGS,
  AXIS_MEANINGS,
  HOUSE_MEANINGS,
  PLANET_MEANINGS,
  SIGN_MEANINGS,
} from "../lib/astroGlossary";

const PLANET_GLYPHS: Record<string, string> = {
  sun: "☉",
  moon: "☽",
  mercury: "☿",
  venus: "♀",
  mars: "♂",
  jupiter: "♃",
  saturn: "♄",
  uranus: "♅",
  neptune: "♆",
  pluto: "♇",
  north_node: "☊",
};

const SIGN_GLYPHS: string[] = [
  "♈",
  "♉",
  "♊",
  "♋",
  "♌",
  "♍",
  "♎",
  "♏",
  "♐",
  "♑",
  "♒",
  "♓",
];
const SIGN_NAMES: string[] = [
  "aries",
  "tauro",
  "geminis",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "escorpio",
  "sagitario",
  "capricornio",
  "acuario",
  "piscis",
];

const ASPECT_STROKE: Record<string, string> = {
  conjuncion: "rgba(107, 91, 149, 0.6)",
  oposicion: "rgba(195, 95, 90, 0.55)",
  cuadratura: "rgba(195, 95, 90, 0.45)",
  trigono: "rgba(98, 153, 148, 0.55)",
  sextil: "rgba(120, 150, 200, 0.55)",
};

function polar(cx: number, cy: number, r: number, degSvg: number) {
  const rad = (degSvg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/**
 * Map a zodiac longitude L (0..360, where 0 = 0 Aries) to an SVG angle so that
 * the ascendant lands on the left and houses go counter-clockwise.
 */
function svgAngle(lonZodiac: number, ascendantLon: number): number {
  const delta = (((lonZodiac - ascendantLon) % 360) + 360) % 360;
  return 180 - delta;
}

function planetTooltip(name: string, planet: Planet): string {
  const meaning = PLANET_MEANINGS[name];
  const sign = planet.sign;
  const house = planet.house ? `, casa ${planet.house}` : "";
  const retro = planet.retrograde ? " (R)" : "";
  if (!meaning) return `${name} en ${sign}${house}${retro}`;
  return `${meaning.name} en ${sign}${house}${retro} — ${meaning.oneLiner}`;
}

function signTooltip(idx: number): string {
  const sign = SIGN_NAMES[idx];
  return `${sign[0].toUpperCase() + sign.slice(1)} — ${SIGN_MEANINGS[sign] ?? ""}`;
}

function houseTooltip(num: number): string {
  return `Casa ${num} — ${HOUSE_MEANINGS[num] ?? ""}`;
}

function axisTooltip(code: "AC" | "DC" | "MC" | "IC"): string {
  const a = AXIS_MEANINGS[code];
  return a ? `${code} · ${a.name} — ${a.long}` : code;
}

type Props = {
  chart: ChartOut;
  size?: number;
};

export function ChartWheel({ chart, size = 520 }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const asc = chart.houses.ascendant.longitude;
  const mc = chart.houses.midheaven.longitude;

  const rOuter = size / 2 - 6;
  const rSignInner = rOuter - 34;
  const rHouseOuter = rSignInner - 6;
  const rHouseInner = rHouseOuter - 78;
  const rPlanetDot = (rHouseOuter + rHouseInner) / 2 + 16;
  const rPlanetGlyph = rPlanetDot - 18;

  // Sign dividers + tooltipped glyphs
  const signLayer: JSX.Element[] = [];
  for (let i = 0; i < 12; i++) {
    const startLon = i * 30;
    const a = svgAngle(startLon, asc);
    const inner = polar(cx, cy, rSignInner, a);
    const outer = polar(cx, cy, rOuter, a);
    signLayer.push(
      <line
        key={`sd${i}`}
        x1={inner.x}
        y1={inner.y}
        x2={outer.x}
        y2={outer.y}
        stroke="rgba(42, 36, 25, 0.2)"
        strokeWidth={1}
      />,
    );
    const midLon = startLon + 15;
    const mid = polar(cx, cy, (rSignInner + rOuter) / 2, svgAngle(midLon, asc));
    signLayer.push(
      <Tooltip
        key={`sg${i}`}
        title={signTooltip(i)}
        arrow
        placement="top"
        enterDelay={150}
      >
        <text
          x={mid.x}
          y={mid.y}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={20}
          fill="#5e544a"
          style={{ cursor: "help" }}
        >
          {SIGN_GLYPHS[i]}
        </text>
      </Tooltip>,
    );
  }

  // House cusps + tooltipped numbers
  const houseLayer: JSX.Element[] = [];
  const cusps = chart.houses.cusps;
  cusps.forEach((cuspLon, i) => {
    const a = svgAngle(cuspLon, asc);
    const start = polar(cx, cy, 16, a);
    const end = polar(cx, cy, rHouseOuter, a);
    const isAxis = i === 0 || i === 3 || i === 6 || i === 9;
    houseLayer.push(
      <line
        key={`hc${i}`}
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        stroke="rgba(42, 36, 25, 0.3)"
        strokeWidth={isAxis ? 1.4 : 0.7}
      />,
    );

    const nextLon = cusps[(i + 1) % 12];
    let delta = nextLon - cuspLon;
    if (delta < 0) delta += 360;
    const midLon = (cuspLon + delta / 2) % 360;
    const mid = polar(cx, cy, rHouseInner + 12, svgAngle(midLon, asc));
    houseLayer.push(
      <Tooltip
        key={`hn${i}`}
        title={houseTooltip(i + 1)}
        arrow
        placement="top"
        enterDelay={150}
      >
        <text
          x={mid.x}
          y={mid.y}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={12}
          fill="rgba(42, 36, 25, 0.55)"
          style={{ cursor: "help" }}
        >
          {i + 1}
        </text>
      </Tooltip>,
    );
  });

  // Aspects: thin lines between planet dot positions
  const aspectLayer = chart.aspects.map((aspect, i) => {
    const pa = chart.planets[aspect.a];
    const pb = chart.planets[aspect.b];
    if (!pa || !pb) return null;
    const aPoint = polar(cx, cy, rHouseInner - 6, svgAngle(pa.longitude, asc));
    const bPoint = polar(cx, cy, rHouseInner - 6, svgAngle(pb.longitude, asc));
    const meaning = ASPECT_MEANINGS[aspect.kind];
    const tip = meaning
      ? `${aspect.a} ${aspect.kind} ${aspect.b} (orbe ${aspect.orb.toFixed(2)}°) — ${meaning.short}`
      : `${aspect.a} ${aspect.kind} ${aspect.b}`;
    return (
      <Tooltip key={`ap${i}`} title={tip} arrow placement="top" enterDelay={200}>
        <line
          x1={aPoint.x}
          y1={aPoint.y}
          x2={bPoint.x}
          y2={bPoint.y}
          stroke={ASPECT_STROKE[aspect.kind] ?? "rgba(0, 0, 0, 0.2)"}
          strokeWidth={1.2}
          style={{ cursor: "help" }}
        />
      </Tooltip>
    );
  });

  // Planet glyphs with tooltips
  const planetLayer = Object.entries(chart.planets).map(([name, planet]) => {
    const a = svgAngle(planet.longitude, asc);
    const dot = polar(cx, cy, rPlanetDot, a);
    const label = polar(cx, cy, rPlanetGlyph, a);
    return (
      <Tooltip
        key={name}
        title={planetTooltip(name, planet)}
        arrow
        placement="top"
        enterDelay={150}
      >
        <g style={{ cursor: "help" }}>
          <circle
            cx={dot.x}
            cy={dot.y}
            r={2.6}
            fill="#403266"
          />
          <text
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={22}
            fill="#403266"
          >
            {PLANET_GLYPHS[name] ?? "●"}
          </text>
          {planet.retrograde ? (
            <text
              x={label.x + 11}
              y={label.y + 9}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={10}
              fill="#403266"
            >
              R
            </text>
          ) : null}
        </g>
      </Tooltip>
    );
  });

  // Axis labels with tooltips
  const axisStyle = { fontSize: 12, fill: "#6b5b95", fontWeight: 700 } as const;
  const ascLabel = polar(cx, cy, rOuter + 14, 180);
  const descLabel = polar(cx, cy, rOuter + 14, 0);
  const mcAngle = svgAngle(mc, asc);
  const icAngle = svgAngle(mc + 180, asc);
  const mcLabel = polar(cx, cy, rOuter + 14, mcAngle);
  const icLabel = polar(cx, cy, rOuter + 14, icAngle);

  const axisLabels: JSX.Element[] = [
    <Tooltip key="ac" title={axisTooltip("AC")} arrow placement="left">
      <text
        x={ascLabel.x}
        y={ascLabel.y}
        textAnchor="end"
        dominantBaseline="central"
        style={{ cursor: "help" }}
        {...axisStyle}
      >
        AC
      </text>
    </Tooltip>,
    <Tooltip key="dc" title={axisTooltip("DC")} arrow placement="right">
      <text
        x={descLabel.x}
        y={descLabel.y}
        textAnchor="start"
        dominantBaseline="central"
        style={{ cursor: "help" }}
        {...axisStyle}
      >
        DC
      </text>
    </Tooltip>,
    <Tooltip key="mc" title={axisTooltip("MC")} arrow placement="top">
      <text
        x={mcLabel.x}
        y={mcLabel.y}
        textAnchor="middle"
        dominantBaseline="text-after-edge"
        style={{ cursor: "help" }}
        {...axisStyle}
      >
        MC
      </text>
    </Tooltip>,
    <Tooltip key="ic" title={axisTooltip("IC")} arrow placement="bottom">
      <text
        x={icLabel.x}
        y={icLabel.y}
        textAnchor="middle"
        dominantBaseline="text-before-edge"
        style={{ cursor: "help" }}
        {...axisStyle}
      >
        IC
      </text>
    </Tooltip>,
  ];

  return (
    <svg
      viewBox={`-22 -22 ${size + 44} ${size + 44}`}
      width="100%"
      style={{
        maxWidth: size + 44,
        display: "block",
        margin: "0 auto",
      }}
      role="img"
      aria-label="Rueda de la carta natal"
    >
      <circle
        cx={cx}
        cy={cy}
        r={rOuter}
        fill="#faf6f1"
        stroke="rgba(42, 36, 25, 0.4)"
        strokeWidth={1}
      />
      <circle
        cx={cx}
        cy={cy}
        r={rSignInner}
        fill="none"
        stroke="rgba(42, 36, 25, 0.3)"
        strokeWidth={0.8}
      />
      {signLayer}
      <circle
        cx={cx}
        cy={cy}
        r={rHouseOuter}
        fill="none"
        stroke="rgba(42, 36, 25, 0.2)"
        strokeWidth={0.6}
      />
      {houseLayer}
      <g opacity={0.7}>{aspectLayer}</g>
      {planetLayer}
      {axisLabels}
    </svg>
  );
}
