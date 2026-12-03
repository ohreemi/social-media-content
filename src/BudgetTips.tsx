import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { loadFont } from "@remotion/fonts";
import { Audio, staticFile } from "remotion";
import { VOICE } from "./voice";

// Poppins (SIL Open Font License) is bundled in public/fonts so renders work offline.
const fontFamily = "Poppins";
for (const weight of ["600", "800", "900"]) {
  loadFont({ family: fontFamily, url: staticFile(`fonts/Poppins-${weight}.woff2`), weight });
}

const C = {
  black: "#0a0a0a",
  pink: "#ff3ea5",
  hot: "#ff006e",
  yellow: "#ffd60a",
  cyan: "#2ee6ff",
  purple: "#9b5cff",
  lime: "#7cff6b",
  white: "#ffffff",
};

export const TRANSITION = 12;
// Minimum scene lengths; each scene stretches to fit its voiceover line (+ a short pause).
const MIN = [90, 105, 105, 105, 105, 105, 90];
export const SCENES = MIN.map((m, i) => Math.max(m, (VOICE[i]?.frames ?? 0) + 18 + (i > 0 ? TRANSITION : 0)));
export const BUDGET_DURATION = SCENES.reduce((a, b) => a + b, 0) - TRANSITION * (SCENES.length - 1);

/** Voice line for scene i, delayed past the incoming transition so lines never overlap. */
const Voice: React.FC<{ i: number }> = ({ i }) =>
  VOICE[i] ? (
    <Sequence from={i > 0 ? TRANSITION : 0}>
      <Audio src={staticFile(VOICE[i].file)} />
    </Sequence>
  ) : null;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- shared pieces ---------- */

const Background: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const x1 = 30 + Math.sin(f / 25) * 20;
  const y1 = 25 + Math.cos(f / 30) * 10;
  const x2 = 70 + Math.cos(f / 22) * 20;
  const y2 = 78 + Math.sin(f / 28) * 10;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${x1}% ${y1}%, ${a}66 0%, transparent 45%),
          radial-gradient(circle at ${x2}% ${y2}%, ${b}55 0%, transparent 45%), ${C.black}`,
      }}
    >
      {/* subtle dotted pattern */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(#ffffff18 2px, transparent 2px)",
          backgroundSize: "48px 48px",
          backgroundPosition: `${f}px ${f / 2}px`,
        }}
      />
    </AbsoluteFill>
  );
};

const Coin: React.FC<{ size: number; color?: string }> = ({ size, color = C.yellow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="46" fill="#e0a800" />
    <circle cx="50" cy="46" r="44" fill={color} />
    <circle cx="50" cy="46" r="34" fill="none" stroke="#e0a800" strokeWidth="5" />
    <text x="50" y="62" textAnchor="middle" fontSize="44" fontWeight="900" fill="#b07d00" fontFamily={fontFamily}>
      $
    </text>
  </svg>
);

const FloatingCoins: React.FC<{ seed: string; count?: number }> = ({ seed, count = 9 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const x = random(`${seed}x${i}`) * 1000;
        const speed = 2 + random(`${seed}s${i}`) * 3;
        const size = 50 + random(`${seed}z${i}`) * 60;
        const y = ((random(`${seed}y${i}`) * 2200 - f * speed) % 2200 + 2200) % 2200 - 150;
        const rot = f * (random(`${seed}r${i}`) * 4 - 2);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, opacity: 0.35, transform: `rotate(${rot}deg)` }}>
            <Coin size={size} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Confetti: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  const colors = [C.pink, C.yellow, C.cyan, C.purple, C.lime];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(60).fill(0).map((_, i) => {
        const angle = random(`a${i}`) * Math.PI * 2;
        const v = 18 + random(`v${i}`) * 22;
        const x = 540 + Math.cos(angle) * v * f;
        const y = 960 + Math.sin(angle) * v * f + 0.9 * f * f;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 22,
              height: 36,
              borderRadius: 6,
              background: colors[i % colors.length],
              transform: `rotate(${f * 15 + i * 40}deg)`,
              opacity: interpolate(f, [30, 50], [1, 0], clamp),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Words pop in one by one; the word at `highlight` gets a colored marker behind it. */
const PopTitle: React.FC<{ text: string; highlight?: number[]; color: string; size?: number; delay?: number }> = ({
  text,
  highlight = [],
  color,
  size = 88,
  delay = 0,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "8px 22px",
        fontFamily,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.1,
        color: C.white,
        textAlign: "center",
        padding: "0 70px",
      }}
    >
      {text.split(" ").map((w, i) => {
        const s = spring({ frame: f - delay - i * 3, fps, config: { damping: 11, stiffness: 180 } });
        const hl = highlight.includes(i);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `scale(${s}) rotate(${(1 - s) * -12}deg)`,
              background: hl ? color : "transparent",
              color: hl ? C.black : C.white,
              padding: hl ? "0 18px" : 0,
              borderRadius: 18,
              boxShadow: hl ? `0 10px 0 ${C.white}` : "none",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Sub: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [delay, delay + 10], [0, 1], clamp);
  return (
    <div
      style={{
        fontFamily,
        fontWeight: 600,
        fontSize: 44,
        color: "#ffffffcc",
        textAlign: "center",
        padding: "0 110px",
        opacity: o,
        transform: `translateY(${(1 - o) * 30}px)`,
      }}
    >
      {text}
    </div>
  );
};

const TipBadge: React.FC<{ n: number; color: string }> = ({ n, color }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9 } });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, transform: `scale(${s})` }}>
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: 60,
          background: color,
          color: C.black,
          fontFamily,
          fontWeight: 900,
          fontSize: 76,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `rotate(${Math.sin(f / 8) * 8}deg)`,
          boxShadow: `0 0 50px ${color}`,
        }}
      >
        {n}
      </div>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 40, color, letterSpacing: 6 }}>TIP {n} / 5</div>
    </div>
  );
};

/** Progress bar at the very top so viewers see how many tips are left */
const Progress: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: "absolute", top: 70, left: 90, right: 90, display: "flex", gap: 14 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        style={{ flex: 1, height: 12, borderRadius: 6, background: i <= n ? C.pink : "#ffffff30" }}
      />
    ))}
  </div>
);

const TipLayout: React.FC<{
  n: number;
  color: string;
  bg: [string, string];
  title: string;
  highlight: number[];
  sub: string;
  children: React.ReactNode;
}> = ({ n, color, bg, title, highlight, sub, children }) => (
  <AbsoluteFill>
    <Background a={bg[0]} b={bg[1]} />
    <FloatingCoins seed={`tip${n}`} count={5} />
    <Progress n={n} />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 290 }}>
      <TipBadge n={n} color={color} />
      <div style={{ height: 760, width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
      <PopTitle text={title} highlight={highlight} color={color} delay={8} />
      <div style={{ height: 40 }} />
      <Sub text={sub} delay={30} />
    </AbsoluteFill>
  </AbsoluteFill>
);

/* ---------- scenes ---------- */

const MoneyBag: React.FC = () => (
  <svg width="420" height="460" viewBox="0 0 200 220">
    <path d="M70 40 L130 40 L115 70 L85 70 Z" fill="#c47a2c" />
    <rect x="78" y="62" width="44" height="14" rx="7" fill={C.pink} />
    <path d="M85 75 C20 100 10 210 100 210 C190 210 180 100 115 75 Z" fill="#e8a24a" />
    <path d="M85 75 C40 100 35 190 80 205" fill="none" stroke="#ffffff40" strokeWidth="6" strokeLinecap="round" />
    <text x="100" y="170" textAnchor="middle" fontSize="80" fontWeight="900" fill="#8a4f12" fontFamily={fontFamily}>
      $
    </text>
  </svg>
);

const HookScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const five = spring({ frame: f, fps, config: { damping: 7 } });
  const bag = spring({ frame: f - 10, fps, config: { damping: 8 } });
  return (
    <AbsoluteFill>
      <Background a={C.pink} b={C.purple} />
      <FloatingCoins seed="hook" count={12} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 10 }}>
        <div style={{ position: "relative", height: 640, width: 900 }}>
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 0,
              fontFamily,
              fontWeight: 900,
              fontSize: 560,
              lineHeight: 1,
              background: `linear-gradient(135deg, ${C.pink}, ${C.yellow})`,
              WebkitBackgroundClip: "text",
              color: "transparent",
              transform: `scale(${five}) rotate(${(1 - five) * -40 - 6}deg)`,
              filter: `drop-shadow(0 0 40px ${C.pink})`,
            }}
          >
            5
          </div>
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 120,
              transform: `scale(${bag}) translateY(${Math.sin(f / 6) * 18}px) rotate(${Math.sin(f / 10) * 8}deg)`,
            }}
          >
            <MoneyBag />
          </div>
        </div>
        <PopTitle text="budgeting tips I wish I knew sooner" highlight={[6]} color={C.yellow} size={96} delay={14} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* Tip 1: coins dropping into a piggy bank */
const Piggy: React.FC = () => {
  const f = useCurrentFrame();
  const drops = [12, 30, 48, 66];
  const lastLand = drops.filter((d) => f >= d + 14).pop();
  const squash = lastLand !== undefined ? 1 - 0.08 * Math.exp(-(f - lastLand - 14) / 4) : 1;
  return (
    <div style={{ position: "relative", width: 700, height: 700 }}>
      {drops.map((d, i) => {
        const y = interpolate(f, [d, d + 14], [-260, 120], clamp);
        const visible = f >= d && f < d + 14;
        return visible ? (
          <div key={i} style={{ position: "absolute", left: 290, top: y, transform: `rotate(${f * 20}deg)` }}>
            <Coin size={120} />
          </div>
        ) : null;
      })}
      <svg
        width="700"
        height="560"
        viewBox="0 0 400 320"
        style={{ position: "absolute", top: 140, transform: `scale(${2 - squash}, ${squash})`, transformOrigin: "bottom" }}
      >
        <ellipse cx="200" cy="300" rx="150" ry="14" fill="#00000060" />
        <rect x="100" y="250" width="40" height="55" rx="12" fill="#e0307f" />
        <rect x="250" y="250" width="40" height="55" rx="12" fill="#e0307f" />
        <polygon points="120,95 145,40 175,90" fill="#e0307f" />
        <ellipse cx="200" cy="185" rx="150" ry="110" fill={C.pink} />
        <ellipse cx="160" cy="150" rx="60" ry="30" fill="#ffffff30" />
        <rect x="165" y="78" width="70" height="14" rx="7" fill="#7a0d43" />
        <ellipse cx="340" cy="190" rx="40" ry="34" fill="#ff7cc2" />
        <circle cx="330" cy="185" r="7" fill="#7a0d43" />
        <circle cx="352" cy="185" r="7" fill="#7a0d43" />
        <circle cx="285" cy="140" r="11" fill={C.black} />
        <circle cx="289" cy="136" r="4" fill={C.white} />
        <path d="M50 170 C20 160 25 130 45 140" fill="none" stroke="#e0307f" strokeWidth="9" strokeLinecap="round" />
      </svg>
      {/* "SAVED" counter */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 20,
          fontFamily,
          fontWeight: 900,
          fontSize: 64,
          color: C.lime,
          transform: `rotate(8deg)`,
        }}
      >
        +${Math.round(interpolate(f, [12, 80], [0, 500], clamp))}
      </div>
    </div>
  );
};

/* Tip 2: animated 50/30/20 donut */
const Donut: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = 150;
  const circ = 2 * Math.PI * r;
  const segs = [
    { pct: 0.5, color: C.pink, label: "NEEDS", sub: "rent · food" },
    { pct: 0.3, color: C.cyan, label: "WANTS", sub: "fun · treats" },
    { pct: 0.2, color: C.yellow, label: "SAVE", sub: "future you" },
  ];
  let start = 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <svg width="520" height="520" viewBox="0 0 400 400" style={{ transform: `rotate(${f * 0.4}deg)` }}>
        <circle cx="200" cy="200" r={r} fill="none" stroke="#ffffff15" strokeWidth="70" />
        {segs.map((s, i) => {
          const p = interpolate(f, [8 + i * 16, 24 + i * 16], [0, 1], clamp);
          const len = circ * s.pct * p;
          const el = (
            <circle
              key={i}
              cx="200"
              cy="200"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="70"
              strokeDasharray={`${len} ${circ}`}
              strokeDashoffset={-start}
              transform="rotate(-90 200 200)"
            />
          );
          start += circ * s.pct;
          return el;
        })}
        <text
          x="200"
          y="218"
          textAnchor="middle"
          fontSize="52"
          fontWeight="900"
          fill={C.white}
          fontFamily={fontFamily}
          transform={`rotate(${-f * 0.4} 200 200)`}
        >
          $$$
        </text>
      </svg>
      <div style={{ display: "flex", gap: 24 }}>
        {segs.map((s, i) => {
          const sc = spring({ frame: f - 14 - i * 16, fps, config: { damping: 10 } });
          return (
            <div
              key={i}
              style={{
                background: s.color,
                borderRadius: 28,
                padding: "16px 26px",
                textAlign: "center",
                fontFamily,
                color: C.black,
                transform: `scale(${sc})`,
              }}
            >
              <div style={{ fontWeight: 900, fontSize: 56 }}>{s.pct * 100}%</div>
              <div style={{ fontWeight: 800, fontSize: 30 }}>{s.label}</div>
              <div style={{ fontWeight: 600, fontSize: 24 }}>{s.sub}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* Tip 3: 24h clock + swinging price tag that gets crossed out */
const WaitClock: React.FC = () => {
  const f = useCurrentFrame();
  const r = 150;
  const circ = 2 * Math.PI * r;
  const p = interpolate(f, [5, 70], [0, 1], clamp);
  const strike = interpolate(f, [70, 80], [0, 1], clamp);
  return (
    <div style={{ position: "relative", width: 900, height: 640 }}>
      <svg width="560" height="560" viewBox="0 0 400 400" style={{ position: "absolute", left: 40, top: 40 }}>
        <circle cx="200" cy="200" r="175" fill="#1c1c1c" stroke={C.purple} strokeWidth="12" />
        {new Array(12).fill(0).map((_, i) => (
          <rect key={i} x="196" y="38" width="8" height="24" rx="4" fill="#ffffff70" transform={`rotate(${i * 30} 200 200)`} />
        ))}
        <circle
          cx="200"
          cy="200"
          r={r}
          fill="none"
          stroke={C.yellow}
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray={`${circ * p} ${circ}`}
          transform="rotate(-90 200 200)"
        />
        <rect x="195" y="80" width="10" height="125" rx="5" fill={C.pink} transform={`rotate(${p * 720} 200 200)`} />
        <rect x="194" y="120" width="12" height="85" rx="6" fill={C.white} transform={`rotate(${p * 60} 200 200)`} />
        <circle cx="200" cy="200" r="14" fill={C.yellow} />
        <text x="200" y="300" textAnchor="middle" fontSize="54" fontWeight="900" fill={C.white} fontFamily={fontFamily}>
          {Math.round(p * 24)}h
        </text>
      </svg>
      {/* price tag */}
      <div
        style={{
          position: "absolute",
          right: 20,
          top: 60,
          transformOrigin: "top center",
          transform: `rotate(${Math.sin(f / 7) * 12}deg)`,
        }}
      >
        <div style={{ width: 4, height: 90, background: "#ffffff90", margin: "0 auto" }} />
        <div
          style={{
            position: "relative",
            background: C.pink,
            borderRadius: 26,
            padding: "26px 36px",
            fontFamily,
            fontWeight: 900,
            fontSize: 76,
            color: C.white,
            boxShadow: `0 0 40px ${C.pink}`,
          }}
        >
          $89
          <div
            style={{
              position: "absolute",
              left: 20,
              top: "48%",
              height: 12,
              width: `${strike * 82}%`,
              background: C.yellow,
              borderRadius: 6,
              transform: "rotate(-12deg)",
            }}
          />
        </div>
        <div
          style={{
            marginTop: 20,
            fontFamily,
            fontWeight: 800,
            fontSize: 38,
            color: C.yellow,
            opacity: strike,
            textAlign: "center",
          }}
        >
          still want it?
        </div>
      </div>
    </div>
  );
};

/* Tip 4: subscription cards get stamped CANCELED and fly away */
const Subscriptions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const subs = [
    { name: "Streaming+", price: 15, color: C.purple, icon: "▶" },
    { name: "Music Pro", price: 11, color: C.cyan, icon: "♪" },
    { name: "Fit App", price: 21, color: C.lime, icon: "★" },
  ];
  let saved = 0;
  return (
    <div style={{ position: "relative", width: 900, height: 700 }}>
      {subs.map((s, i) => {
        const stampAt = 14 + i * 20;
        const stamp = spring({ frame: f - stampAt, fps, config: { damping: 12 } });
        const fly = interpolate(f, [stampAt + 12, stampAt + 24], [0, 1], clamp);
        if (f >= stampAt + 6) saved += s.price;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 90,
              top: 40 + i * 170,
              width: 720,
              height: 150,
              borderRadius: 34,
              background: "#1b1b1b",
              border: `5px solid ${s.color}`,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              gap: 30,
              fontFamily,
              transform: `translateX(${fly * 1100}px) rotate(${fly * 25}deg)`,
              opacity: 1 - fly * 0.6,
            }}
          >
            <div
              style={{
                width: 90,
                height: 90,
                borderRadius: 24,
                background: s.color,
                color: C.black,
                fontSize: 54,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
              }}
            >
              {s.icon}
            </div>
            <div style={{ flex: 1, color: C.white, fontWeight: 800, fontSize: 48 }}>{s.name}</div>
            <div style={{ color: s.color, fontWeight: 900, fontSize: 50 }}>${s.price}/mo</div>
            {f >= stampAt && (
              <div
                style={{
                  position: "absolute",
                  left: 190,
                  top: 30,
                  border: `8px solid ${C.hot}`,
                  color: C.hot,
                  borderRadius: 18,
                  padding: "0 24px",
                  fontWeight: 900,
                  fontSize: 64,
                  background: "#0a0a0acc",
                  transform: `scale(${3 - 2 * stamp}) rotate(-10deg)`,
                  opacity: stamp,
                }}
              >
                CANCELED
              </div>
            )}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          width: "100%",
          textAlign: "center",
          fontFamily,
          fontWeight: 900,
          fontSize: 84,
          color: C.lime,
          textShadow: `0 0 30px ${C.lime}`,
          transform: `scale(${saved > 0 ? 1 + 0.06 * Math.sin(f / 3) : 0})`,
        }}
      >
        +${saved}/mo saved
      </div>
    </div>
  );
};

/* Tip 5: phone with spending list filling in */
const Tracker: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [
    { name: "Coffee", amt: 5, color: C.yellow },
    { name: "Groceries", amt: 62, color: C.lime },
    { name: "Gas", amt: 40, color: C.cyan },
    { name: "Takeout", amt: 28, color: C.pink },
  ];
  const shown = rows.filter((_, i) => f >= 10 + i * 14);
  const total = shown.reduce((a, r) => a + r.amt, 0);
  const lens = spring({ frame: f - 70, fps, config: { damping: 10 } });
  return (
    <div style={{ position: "relative", width: 900, height: 740 }}>
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 0,
          width: 520,
          height: 740,
          borderRadius: 70,
          background: "#161616",
          border: `10px solid ${C.white}`,
          padding: "70px 34px 34px",
          fontFamily,
          boxShadow: `0 0 60px ${C.purple}90`,
        }}
      >
        <div style={{ position: "absolute", top: 24, left: 200, width: 100, height: 22, borderRadius: 11, background: C.white }} />
        <div style={{ color: C.white, fontWeight: 900, fontSize: 44, marginBottom: 22 }}>This week</div>
        {rows.map((r, i) => {
          const s = spring({ frame: f - 10 - i * 14, fps, config: { damping: 12 } });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                background: "#262626",
                borderRadius: 24,
                padding: "16px 20px",
                marginBottom: 16,
                transform: `translateX(${(1 - s) * 500}px)`,
                opacity: s,
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  background: r.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24">
                  <path d="M4 12 L10 18 L20 6" fill="none" stroke={C.black} strokeWidth="4" strokeLinecap="round" />
                </svg>
              </div>
              <div style={{ flex: 1, color: C.white, fontWeight: 700, fontSize: 36 }}>{r.name}</div>
              <div style={{ color: r.color, fontWeight: 900, fontSize: 38 }}>-${r.amt}</div>
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            bottom: 34,
            left: 34,
            right: 34,
            borderRadius: 26,
            background: C.pink,
            padding: "18px 24px",
            display: "flex",
            justifyContent: "space-between",
            color: C.black,
            fontWeight: 900,
            fontSize: 42,
          }}
        >
          <span>Total</span>
          <span>${total}</span>
        </div>
      </div>
      {/* magnifying glass */}
      <svg
        width="260"
        height="260"
        viewBox="0 0 100 100"
        style={{ position: "absolute", left: 40, top: 360, transform: `scale(${lens}) rotate(${Math.sin(f / 6) * 10}deg)` }}
      >
        <circle cx="40" cy="40" r="28" fill="#2ee6ff40" stroke={C.yellow} strokeWidth="9" />
        <rect x="60" y="62" width="34" height="13" rx="6" fill={C.yellow} transform="rotate(45 60 62)" />
      </svg>
    </div>
  );
};

const CtaScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tapAt = 45;
  const tapped = f >= tapAt;
  const btn = spring({ frame: f - 10, fps, config: { damping: 8 } });
  const press = tapped ? 1 - 0.12 * Math.exp(-(f - tapAt) / 3) : 1;
  const handX = interpolate(f, [20, tapAt], [380, 0], clamp);
  const handY = interpolate(f, [20, tapAt], [300, 0], clamp);
  return (
    <AbsoluteFill>
      <Background a={C.pink} b={C.yellow} />
      <FloatingCoins seed="cta" count={10} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 90 }}>
        <PopTitle text="Follow for more money tips" highlight={[3, 4]} color={C.pink} size={104} />
        <div style={{ position: "relative" }}>
          <div
            style={{
              fontFamily,
              fontWeight: 900,
              fontSize: 72,
              padding: "34px 90px",
              borderRadius: 80,
              background: tapped ? C.white : C.pink,
              color: tapped ? C.black : C.white,
              boxShadow: `0 0 60px ${tapped ? C.white : C.pink}`,
              transform: `scale(${btn * press})`,
              display: "flex",
              alignItems: "center",
              gap: 24,
            }}
          >
            {tapped ? (
              <>
                <svg width="64" height="64" viewBox="0 0 24 24">
                  <path d="M4 12 L10 18 L20 6" fill="none" stroke={C.pink} strokeWidth="4" strokeLinecap="round" />
                </svg>
                Following
              </>
            ) : (
              "+ Follow"
            )}
          </div>
          {/* tapping finger (circle cursor) */}
          <div
            style={{
              position: "absolute",
              right: 60,
              bottom: -40,
              width: 90,
              height: 90,
              borderRadius: 45,
              background: "#ffffffaa",
              border: `6px solid ${C.white}`,
              transform: `translate(${handX}px, ${handY}px) scale(${f > 15 ? press : 0})`,
            }}
          />
        </div>
      </AbsoluteFill>
      <Confetti start={tapAt} />
    </AbsoluteFill>
  );
};

/* ---------- full video ---------- */

const t = linearTiming({ durationInFrames: TRANSITION });

export const BudgetTips: React.FC = () => (
  <AbsoluteFill style={{ background: C.black }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={SCENES[0]}>
        <Voice i={0} />
        <HookScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={SCENES[1]}>
        <Voice i={1} />
        <TipLayout n={1} color={C.pink} bg={[C.pink, C.hot]} title="Pay yourself first" highlight={[1]} sub="Move money to savings the day you get paid, before you spend.">
          <Piggy />
        </TipLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-right" })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={SCENES[2]}>
        <Voice i={2} />
        <TipLayout n={2} color={C.cyan} bg={[C.cyan, C.purple]} title="Use the 50/30/20 rule" highlight={[2]} sub="Half for needs, 30% for wants, 20% straight to savings.">
          <Donut />
        </TipLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={flip({ direction: "from-left" })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={SCENES[3]}>
        <Voice i={3} />
        <TipLayout n={3} color={C.yellow} bg={[C.purple, C.yellow]} title="Wait 24 hours before buying" highlight={[1, 2]} sub="If you still want it tomorrow, then decide.">
          <WaitClock />
        </TipLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={SCENES[4]}>
        <Voice i={4} />
        <TipLayout n={4} color={C.lime} bg={[C.hot, C.lime]} title="Cancel subscriptions you forgot" highlight={[0]} sub="Check your bank statement for sneaky monthly charges.">
          <Subscriptions />
        </TipLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom" })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={SCENES[5]}>
        <Voice i={5} />
        <TipLayout n={5} color={C.purple} bg={[C.purple, C.pink]} title="Track every dollar for a month" highlight={[2]} sub="You can't fix what you can't see.">
          <Tracker />
        </TipLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-top" })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={SCENES[6]}>
        <Voice i={6} />
        <CtaScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
