/** The big foil-wrapped burrito on the homepage. Swap for a real photo when we have one. */

// Fixed pseudo-random spread, so the server and browser always draw the same thing.
const spread = (i: number, step: number, size: number) => ((i * step) % 97) / 97 * size - size / 2;

const rice = Array.from({ length: 64 }, (_, i) => ({
  x: Math.round(320 + spread(i, 37, 214)),
  y: Math.round(158 + spread(i, 59, 104)),
  turn: (i * 47) % 180,
}));

const beans = [
  [246, 150, 20], [282, 190, -30], [336, 132, 10], [392, 172, 40], [352, 204, -10], [300, 124, -40], [228, 176, 60],
];
const tomatoes = [
  [268, 122, 12], [366, 158, 40], [312, 172, 70], [404, 140, 20], [262, 204, 30],
];
const corn = [
  [330, 190], [382, 200], [290, 152], [352, 116], [236, 134], [412, 166], [312, 212],
];

const foilTop =
  "M176 372 L204 340 L232 366 L262 328 L296 360 L330 322 L360 356 L396 330 L424 362 L464 334";

export function HeroBurrito({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 680 720"
      role="img"
      aria-label="Illustration of a burrito cut open to show rice, beans, tomato, corn and lettuce, half wrapped in foil"
    >
      <defs>
        <linearGradient id="tortilla" x1="0" x2="1">
          <stop offset="0" stopColor="#fbe7bd" />
          <stop offset=".55" stopColor="#f0cd90" />
          <stop offset="1" stopColor="#c98f4b" />
        </linearGradient>
        <linearGradient id="foil" x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".35" stopColor="#d5dde0" />
          <stop offset=".6" stopColor="#f3f6f7" />
          <stop offset="1" stopColor="#8d9ba1" />
        </linearGradient>
        <clipPath id="body">
          <path d="M190 160 C184 320 186 480 178 800 L462 800 C454 480 456 320 450 160 Z" />
        </clipPath>
        <clipPath id="foil-shape">
          <path d={`${foilTop} L470 800 L170 800 Z`} />
        </clipPath>
      </defs>

      <g transform="rotate(17 320 420)">
        {/* flat cast shadow */}
        <path d="M250 190 L520 230 L560 840 L230 840 Z" fill="#d6d600" />

        {/* tortilla */}
        <g clipPath="url(#body)">
          <rect x="170" y="100" width="300" height="720" fill="url(#tortilla)" />
          <path d="M190 200 C270 290 300 300 330 420 L190 420 Z" fill="#fff3d6" opacity=".55" />
          <path d="M196 214 C284 280 322 330 336 420" fill="none" stroke="#c98f4b" strokeWidth="4" />
          {[[226, 262, 17, 11], [262, 320, 12, 8], [372, 276, 22, 13], [410, 318, 14, 9], [334, 262, 9, 6], [424, 252, 9, 7]].map(
            ([x, y, rx, ry]) => (
              <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill="#a8622a" opacity=".5" />
            ),
          )}
        </g>

        {/* foil */}
        <g clipPath="url(#foil-shape)">
          <rect x="160" y="310" width="320" height="500" fill="url(#foil)" />
          {[
            ["M176 372 L232 366 L214 470 Z", "#fff"],
            ["M232 366 L296 360 L268 520 Z", "#b9c5ca"],
            ["M296 360 L360 356 L330 470 Z", "#fff"],
            ["M360 356 L424 362 L404 540 Z", "#a9b7bd"],
            ["M424 362 L470 334 L470 560 Z", "#76868d"],
            ["M214 470 L268 520 L190 640 Z", "#c7d1d5"],
            ["M330 470 L268 520 L322 660 Z", "#e9eef0"],
            ["M330 470 L404 540 L322 660 Z", "#bcc8cd"],
            ["M404 540 L470 560 L430 720 Z", "#8b9aa1"],
            ["M190 640 L268 520 L262 760 Z", "#f8fafb"],
            ["M322 660 L404 540 L410 780 Z", "#dce3e6"],
          ].map(([d, fill]) => (
            <path key={d} d={d} fill={fill} opacity=".75" />
          ))}
        </g>
        <path d={foilTop} fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />

        {/* cut face */}
        <ellipse cx="320" cy="160" rx="131" ry="78" fill="#f7dba6" />
        <ellipse cx="320" cy="160" rx="118" ry="67" fill="#b9793a" />
        <path
          d="M208 150 q-8 -34 24 -36 q8 -30 40 -24 q18 -26 48 -10 q28 -18 50 6 q32 -6 40 24 q30 6 20 40 q4 40 -40 52 q-70 28 -140 2 q-46 -14 -42 -54Z"
          fill="#4f9b35"
        />
        <path
          d="M222 154 q-2 -28 26 -30 q10 -22 38 -16 q22 -18 46 -2 q26 -12 42 8 q26 0 32 22 q18 10 8 32 q-12 34 -62 40 q-64 10 -104 -10 q-28 -14 -26 -44Z"
          fill="#8cc63f"
        />
        {rice
          .filter(({ x, y }) => ((x - 320) / 100) ** 2 + ((y - 162) / 48) ** 2 < 1)
          .map(({ x, y, turn }) => (
            <rect key={`${x}-${y}`} x={x - 11} y={y - 4} width="22" height="8" rx="4" fill="#fffaf0" stroke="#e6d6b4" transform={`rotate(${turn} ${x} ${y})`} />
          ))}
        {beans.map(([x, y, turn]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
            <ellipse rx="17" ry="11" fill="#3a1a14" />
            <ellipse cx="-4" cy="-4" rx="7" ry="3" fill="#8a5548" />
          </g>
        ))}
        {tomatoes.map(([x, y, turn]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
            <rect x="-12" y="-12" width="24" height="24" rx="5" fill="#c92f17" />
            <rect x="-12" y="-12" width="24" height="12" rx="5" fill="#f2583a" />
          </g>
        ))}
        {corn.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="8" fill="#ffc629" stroke="#d99a00" strokeWidth="2" />
          </g>
        ))}
      </g>

      {/* flying ingredients */}
      <g transform="translate(118 178) rotate(-18)">
        <circle r="54" fill="#3f8f2f" />
        <circle r="46" fill="#eaf6c4" />
        {[0, 60, 120, 180, 240, 300].map((turn) => (
          <path key={turn} d="M0 -5 L-17 -36 Q0 -46 17 -36 Z" fill="#a5d64c" transform={`rotate(${turn})`} />
        ))}
      </g>
      <g transform="translate(596 372) rotate(28)">
        <path d="M-12 -58 C34 -50 40 20 -6 84 C4 30 -6 -10 -30 -34 Z" fill="#d3341a" />
        <path d="M-12 -58 C10 -40 16 10 0 60" fill="none" stroke="#ff8a6b" strokeWidth="6" strokeLinecap="round" />
        <path d="M-32 -34 Q-24 -64 -8 -60 Q-6 -84 12 -90" fill="none" stroke="#1f6b3a" strokeWidth="11" strokeLinecap="round" />
      </g>
      <g transform="translate(84 452) rotate(20)" fill="#1f7a3f">
        <path d="M0 60 C-4 30 -2 10 0 -8" stroke="#1f7a3f" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M0 6 C-46 8 -54 -22 -38 -36 C-26 -30 -20 -26 -18 -20 C-22 -44 -8 -60 4 -60 C16 -56 20 -40 14 -22 C24 -32 38 -30 44 -20 C44 2 24 10 0 6Z" />
      </g>
    </svg>
  );
}
