// Illustrations vectorielles dorées, utilisées tant qu'aucune photo produit n'est fournie.
import type { ReactNode } from "react";

type Props = { art: string; uid: string; label?: string; className?: string; tone?: "cream" | "dark" };

function linksAlong(
  fn: (t: number) => [number, number],
  count: number,
  rx: number,
  ry: number,
  stroke: string,
  sw: number
) {
  const out: ReactNode[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const [x, y] = fn(t);
    const [x2, y2] = fn(Math.min(1, t + 0.001));
    const [x1, y1] = fn(Math.max(0, t - 0.001));
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    out.push(
      <ellipse key={i} cx={x} cy={y} rx={rx} ry={i % 2 ? ry * 0.55 : ry} fill="none" stroke={stroke} strokeWidth={sw} transform={`rotate(${ang} ${x} ${y})`} />
    );
  }
  return out;
}

// arc en U : de (x0,y0) à (x1,y0) avec creux à depth
const uArc = (x0: number, x1: number, y0: number, depth: number) => (t: number): [number, number] => {
  const x = x0 + (x1 - x0) * t;
  const k = 2 * t - 1;
  return [x, y0 + depth * (1 - k * k)];
};

export default function JewelArt({ art, uid: rawUid, label, className, tone = "cream" }: Props) {
  // les identifiants SVG ne tolèrent ni espaces ni « | » (clés de panier « 12|45 cm »)
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "_");
  const g = `m-${uid}`;
  const gs = `s-${uid}`;
  const bg = `b-${uid}`;
  const M = `url(#${g})`;
  const S = `url(#${gs})`;

  const chain = (depth = 150, rx = 7, ry = 4.5, sw = 2.6, n = 42) =>
    linksAlong(uArc(70, 330, 40, depth), n, rx, ry, M, sw);

  let body: ReactNode;
  switch (art) {
    case "chain":
      body = <>{chain(210, 7, 4.5, 2.6, 52)}</>;
      break;
    case "chain-heavy":
      body = <>{linksAlong(uArc(80, 320, 40, 220), 30, 12, 8, M, 6)}</>;
      break;
    case "name":
      body = (
        <>
          {linksAlong(uArc(70, 330, 40, 140), 44, 5, 3, M, 2)}
          <text x="200" y="240" textAnchor="middle" fontFamily="var(--font-amiri), serif" fontSize="92" fontWeight="700" fill={M} stroke="#8c6420" strokeWidth="0.6">
            أميرة
          </text>
        </>
      );
      break;
    case "pendant-hand":
      body = (
        <>
          {chain(140, 5, 3.2, 2, 44)}
          <g transform="translate(200 250)">
            <path
              d="M-38 -28 C-40 -60 -28 -62 -24 -36 L-22 -62 C-20 -86 -6 -86 -6 -62 L-6 -70 C-4 -92 10 -92 10 -70 L10 -62 C12 -84 26 -84 26 -60 L26 -30 C30 -48 44 -46 42 -26 C40 0 34 30 0 46 C-34 30 -40 0 -38 -28 Z"
              fill={M} stroke="#7a5518" strokeWidth="1.2"
            />
            <circle cx="0" cy="6" r="11" fill="none" stroke="#fff6dc" strokeWidth="2.5" opacity=".8" />
            <circle cx="0" cy="6" r="4" fill="#fff6dc" opacity=".8" />
          </g>
          <circle cx="200" cy="192" r="6" fill="none" stroke={M} strokeWidth="3" />
        </>
      );
      break;
    case "pendant-coin":
      body = (
        <>
          {chain(140, 5, 3.2, 2, 44)}
          <circle cx="200" cy="192" r="7" fill="none" stroke={M} strokeWidth="3" />
          <circle cx="200" cy="255" r="58" fill={M} stroke="#7a5518" strokeWidth="1.5" />
          <circle cx="200" cy="255" r="48" fill="none" stroke="#fff3cf" strokeWidth="1" opacity=".7" strokeDasharray="1 5" strokeLinecap="round" />
          <text x="200" y="272" textAnchor="middle" fontFamily="var(--font-amiri), serif" fontSize="44" fill="#6f4b14" opacity=".85">الله</text>
        </>
      );
      break;
    case "pendant-butterfly":
      body = (
        <>
          {chain(140, 5, 3.2, 2, 44)}
          <g transform="translate(200 240)">
            <ellipse cx="-24" cy="-12" rx="26" ry="20" transform="rotate(-25 -24 -12)" fill={M} />
            <ellipse cx="24" cy="-12" rx="26" ry="20" transform="rotate(25 24 -12)" fill={M} />
            <ellipse cx="-18" cy="20" rx="16" ry="12" transform="rotate(25 -18 20)" fill={M} />
            <ellipse cx="18" cy="20" rx="16" ry="12" transform="rotate(-25 18 20)" fill={M} />
            <rect x="-3" y="-26" width="6" height="56" rx="3" fill="#7a5518" />
            {[-30, -14, 14, 30].map((x) => <circle key={x} cx={x} cy={-12} r="3.5" fill="#fff" opacity=".9" />)}
          </g>
        </>
      );
      break;
    case "pendant-heart":
      body = (
        <>
          {chain(140, 5, 3.2, 2, 44)}
          <path d="M200 300 C150 262 140 230 160 212 C176 198 194 206 200 220 C206 206 224 198 240 212 C260 230 250 262 200 300 Z" fill={M} stroke="#7a5518" strokeWidth="1.2" />
          <path d="M168 222 C176 212 186 214 190 222" stroke="#fff6dc" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" />
        </>
      );
      break;
    case "necklace":
    case "necklace-bib": {
      const drops: ReactNode[] = [];
      const f = uArc(95, 305, 120, 110);
      for (let i = 0; i <= 12; i++) {
        const [x, y] = f(i / 12);
        const len = 22 + 26 * Math.sin((Math.PI * i) / 12);
        drops.push(
          <g key={i}>
            <line x1={x} y1={y} x2={x} y2={y + len} stroke={M} strokeWidth="2" />
            <path d={`M${x} ${y + len} q-9 14 0 24 q9 -10 0 -24z`} fill={M} />
          </g>
        );
      }
      body = (
        <>
          {chain(130, 5, 3.2, 2.2, 40)}
          {linksAlong(f, 26, 8, 6, M, 4)}
          {drops}
        </>
      );
      break;
    }
    case "bangle":
    case "cuff": {
      const open = art === "cuff";
      body = (
        <g transform="translate(200 210)">
          <ellipse cx="0" cy="18" rx="130" ry="58" fill="none" stroke="#6f4b14" strokeWidth="30" opacity=".35" />
          <ellipse
            cx="0" cy="0" rx="130" ry="58" fill="none" stroke={M} strokeWidth={open ? 42 : 30}
            strokeDasharray={open ? "560 80" : undefined} strokeDashoffset={open ? -330 : undefined}
          />
          <ellipse cx="0" cy="0" rx="130" ry="58" fill="none" stroke="#fff4d1" strokeWidth="1.4" strokeDasharray="3 9" opacity=".8" />
          <ellipse cx="0" cy="-8" rx="130" ry="58" fill="none" stroke="#fff4d1" strokeWidth="1" opacity=".5" strokeDasharray={open ? "560 80" : undefined} strokeDashoffset={open ? -330 : undefined} />
        </g>
      );
      break;
    }
    case "bangle-set":
      body = (
        <g transform="translate(200 160)">
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(0 ${i * 30})`}>
              <ellipse cx="0" cy="0" rx="125" ry="50" fill="none" stroke={M} strokeWidth="14" />
              <ellipse cx="0" cy="0" rx="125" ry="50" fill="none" stroke="#7a5518" strokeWidth="14" strokeDasharray="2 7" opacity=".45" />
            </g>
          ))}
        </g>
      );
      break;
    case "bracelet":
      body = (
        <>
          {linksAlong((t) => [200 + 120 * Math.cos(t * 2 * Math.PI), 205 + 70 * Math.sin(t * 2 * Math.PI)], 34, 11, 7, M, 4.5)}
          <rect x="300" y="196" width="34" height="18" rx="4" fill={M} />
        </>
      );
      break;
    case "bracelet-beads":
      body = (
        <>
          <ellipse cx="200" cy="205" rx="120" ry="70" fill="none" stroke={M} strokeWidth="1.5" />
          {Array.from({ length: 26 }, (_, i) => {
            const a = (i / 26) * 2 * Math.PI;
            return <circle key={i} cx={200 + 120 * Math.cos(a)} cy={205 + 70 * Math.sin(a)} r="9" fill={M} stroke="#7a5518" strokeWidth=".8" />;
          })}
        </>
      );
      break;
    case "ring":
    case "ring-stone":
    case "ring-signet":
      body = (
        <g transform="translate(200 230)">
          <ellipse cx="0" cy="8" rx="95" ry="40" fill="none" stroke="#6f4b14" strokeWidth="22" opacity=".3" />
          <ellipse cx="0" cy="0" rx="95" ry="40" fill="none" stroke={M} strokeWidth="22" />
          <ellipse cx="0" cy="-6" rx="95" ry="40" fill="none" stroke="#fff4d1" strokeWidth="1.2" opacity=".6" />
          {art === "ring-stone" && (
            <g transform="translate(0 -62)">
              <path d="M-14 26 L-6 4 L6 4 L14 26 Z" fill={M} />
              <path d="M-30 -10 L-16 -30 L16 -30 L30 -10 L0 26 Z" fill={S} stroke="#c9d3dc" strokeWidth="1" />
              <path d="M-30 -10 L30 -10 M-16 -30 L-8 -10 L0 26 L8 -10 L16 -30" stroke="#ffffff" strokeWidth="1" fill="none" opacity=".9" />
            </g>
          )}
          {art === "ring-signet" && (
            <g transform="translate(0 -38)">
              <ellipse cx="0" cy="0" rx="50" ry="26" fill={M} stroke="#7a5518" strokeWidth="1.5" />
              <ellipse cx="0" cy="0" rx="38" ry="18" fill="none" stroke="#fff4d1" strokeWidth="1.2" opacity=".7" />
              <text x="0" y="8" textAnchor="middle" fontFamily="var(--font-cormorant), serif" fontSize="24" fontStyle="italic" fill="#6f4b14">A</text>
            </g>
          )}
        </g>
      );
      break;
    case "ring-pair":
      body = (
        <>
          <ellipse cx="160" cy="215" rx="80" ry="34" fill="none" stroke={M} strokeWidth="18" transform="rotate(-14 160 215)" />
          <ellipse cx="240" cy="215" rx="80" ry="34" fill="none" stroke={M} strokeWidth="14" transform="rotate(14 240 215)" />
          <ellipse cx="160" cy="215" rx="80" ry="34" fill="none" stroke={M} strokeWidth="18" strokeDasharray="60 500" strokeDashoffset="-40" transform="rotate(-14 160 215)" />
        </>
      );
      break;
    case "earrings":
    case "earrings-drop":
      body = (
        <>
          {[140, 260].map((x) => (
            <g key={x}>
              <path d={`M${x} 95 q-16 -24 0 -38 q14 -10 18 8`} fill="none" stroke={M} strokeWidth="4" strokeLinecap="round" />
              <circle cx={x} cy={110} r="10" fill={M} />
              <line x1={x} y1={120} x2={x} y2={160} stroke={M} strokeWidth="3" />
              <path d={`M${x} 160 C${x - 44} 230 ${x - 34} 290 ${x} 292 C${x + 34} 290 ${x + 44} 230 ${x} 160 Z`} fill={M} stroke="#7a5518" strokeWidth="1.2" />
              <path d={`M${x - 14} 240 q4 -26 12 -40`} stroke="#fff6dc" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
            </g>
          ))}
        </>
      );
      break;
    case "earrings-hoop":
      body = (
        <>
          {[135, 265].map((x) => (
            <g key={x}>
              <circle cx={x} cy={210} r="72" fill="none" stroke={M} strokeWidth="13" />
              <circle cx={x} cy={210} r="72" fill="none" stroke="#fff4d1" strokeWidth="1.2" opacity=".6" strokeDasharray="120 400" strokeDashoffset="-260" />
            </g>
          ))}
        </>
      );
      break;
    case "earrings-stud":
      body = (
        <>
          {[150, 250].map((x) => (
            <g key={x}>
              <rect x={x - 2} y="200" width="4" height="56" fill={M} />
              <circle cx={x} cy={196} r="26" fill={M} stroke="#7a5518" strokeWidth="1.2" />
              <circle cx={x - 8} cy={188} r="7" fill="#fff6dc" opacity=".75" />
            </g>
          ))}
        </>
      );
      break;
    case "set":
    case "set-small":
      body = (
        <>
          {linksAlong(uArc(60, 260, 50, 140), 34, 5, 3.2, M, 2)}
          {art === "set" ? (
            linksAlong(uArc(95, 225, 115, 80), 18, 7, 5, M, 3.5)
          ) : (
            <path d="M160 222 C150 200 162 196 166 212 L168 192 C170 178 180 178 180 192 L182 186 C184 172 194 172 194 186 L194 192 C196 178 206 178 206 194 L206 214 C210 202 220 204 218 216 C216 236 200 252 183 260 C166 252 160 236 160 222 Z" fill={M} />
          )}
          {[300, 345].map((x) => (
            <g key={x}>
              <circle cx={x} cy={110} r="7" fill={M} />
              <path d={`M${x} 118 C${x - 22} 160 ${x - 16} 190 ${x} 190 C${x + 16} 190 ${x + 22} 160 ${x} 118 Z`} fill={M} />
            </g>
          ))}
          <ellipse cx="320" cy="290" rx="42" ry="18" fill="none" stroke={M} strokeWidth="10" />
          {art === "set" && <circle cx="320" cy="270" r="10" fill={S} />}
        </>
      );
      break;
    case "bar":
      body = (
        <g transform="translate(200 210) rotate(-8)">
          <rect x="-80" y="-112" width="160" height="236" rx="10" fill="#6f4b14" opacity=".35" transform="translate(8 10)" />
          <rect x="-80" y="-118" width="160" height="236" rx="10" fill={M} stroke="#7a5518" strokeWidth="1.5" />
          <rect x="-66" y="-104" width="132" height="208" rx="6" fill="none" stroke="#fff3cf" strokeWidth="1.2" opacity=".7" />
          <text x="0" y="-62" textAnchor="middle" fontFamily="var(--font-cormorant), serif" fontSize="17" letterSpacing="3" fill="#5c3d0e">FINE GOLD</text>
          <text x="0" y="-4" textAnchor="middle" fontFamily="var(--font-cormorant), serif" fontSize="40" fontWeight="700" fill="#5c3d0e">{label ?? "10 g"}</text>
          <text x="0" y="34" textAnchor="middle" fontFamily="var(--font-cormorant), serif" fontSize="18" letterSpacing="2" fill="#5c3d0e">999.9</text>
          <text x="0" y="78" textAnchor="middle" fontFamily="var(--font-amiri), serif" fontSize="22" fill="#5c3d0e">أميرة الدهب</text>
        </g>
      );
      break;
    case "coin":
      body = (
        <g transform="translate(200 210)">
          <ellipse cx="8" cy="12" rx="118" ry="118" fill="#6f4b14" opacity=".3" />
          <circle r="118" fill={M} stroke="#7a5518" strokeWidth="2" />
          <circle r="104" fill="none" stroke="#fff3cf" strokeWidth="2" opacity=".6" strokeDasharray="2 6" strokeLinecap="round" />
          <circle r="92" fill="none" stroke="#7a5518" strokeWidth="1" opacity=".6" />
          <text y="-18" textAnchor="middle" fontFamily="var(--font-amiri), serif" fontSize="40" fill="#5c3d0e">جنيه ذهب</text>
          <text y="30" textAnchor="middle" fontFamily="var(--font-cormorant), serif" fontSize="28" fontWeight="700" fill="#5c3d0e">{label ?? "21K"}</text>
          <text y="62" textAnchor="middle" fontFamily="var(--font-cormorant), serif" fontSize="14" letterSpacing="3" fill="#5c3d0e">EGYPT</text>
        </g>
      );
      break;
    default:
      body = <>{chain()}</>;
  }

  const dark = tone === "dark";
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a5f1c" />
          <stop offset=".28" stopColor="#e3bd6a" />
          <stop offset=".5" stopColor="#fbe9b4" />
          <stop offset=".72" stopColor="#cc9a3f" />
          <stop offset="1" stopColor="#7d5416" />
        </linearGradient>
        <linearGradient id={gs} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#dfe8f0" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <radialGradient id={bg} cx=".5" cy=".42" r=".75">
          <stop offset="0" stopColor={dark ? "#2a2219" : "#fffdf8"} />
          <stop offset="1" stopColor={dark ? "#14100b" : "#efe5d2"} />
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#${bg})`} />
      <ellipse cx="200" cy="350" rx="130" ry="10" fill="#000" opacity={dark ? 0.35 : 0.06} />
      {body}
    </svg>
  );
}
