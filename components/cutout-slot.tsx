/**
 * A plain grey food shape where a cut-out photo (food on a white or clear
 * background) will go. Picked from the item or category name.
 */

/** A wrapped burrito, open at the right-hand end. */
const burrito = (
  <g transform="rotate(-8 180 126)">
    <path d="M232 76 h42 q38 10 38 50 t-38 50 h-42Z" opacity=".6" />
    <path d="M84 72 h142 l14 14 -10 18 14 20 -12 20 12 18 -16 18 h-144 q-40 0 -40 -54 t40 -54Z" />
  </g>
);

const shapes = {
  burrito,
  twoBurritos: (
    <>
      <g transform="translate(46 -8) scale(.82)">{burrito}</g>
      <g transform="translate(14 60) scale(.82)" stroke="#fff" strokeWidth="5">{burrito}</g>
    </>
  ),
  tacos: (
    <>
      <path d="M88 178 a92 92 0 0 1 184 0Z" opacity=".6" />
      <g stroke="#fff" strokeWidth="5">
        <path d="M26 200 a84 84 0 0 1 168 0 q0 10 -10 10 h-148 q-10 0 -10 -10Z" />
        <path d="M166 200 a84 84 0 0 1 168 0 q0 10 -10 10 h-148 q-10 0 -10 -10Z" />
      </g>
    </>
  ),
  bowl: (
    <>
      <ellipse cx="180" cy="130" rx="142" ry="86" opacity=".6" />
      <ellipse cx="180" cy="126" rx="112" ry="62" />
    </>
  ),
  plate: (
    <>
      <ellipse cx="180" cy="138" rx="142" ry="78" opacity=".6" />
      <g transform="translate(68 56) scale(.62)">{burrito}</g>
    </>
  ),
  chips: (
    <>
      <path d="M66 176 L124 52 L186 176Z M150 176 L214 40 L262 176Z M224 150 L286 82 L302 150Z" opacity=".6" />
      <path d="M44 146 h272 l-30 66 h-212Z" />
    </>
  ),
  drink: (
    <>
      <path d="M190 70 L206 14 h16 L206 70Z" opacity=".6" />
      <rect x="118" y="54" width="124" height="20" rx="8" />
      <path d="M124 82 h112 l-14 136 h-84Z" />
    </>
  ),
};

function shapeFor(name: string) {
  const text = name.toLowerCase();
  if (/breakfast/.test(text)) return shapes.plate;
  if (/bowl/.test(text)) return shapes.bowl;
  if (/taco|special/.test(text)) return shapes.tacos;
  if (/side|chip/.test(text)) return shapes.chips;
  if (/drink/.test(text)) return shapes.drink;
  if (/signature/.test(text)) return shapes.twoBurritos;
  return shapes.burrito;
}

export function CutoutSlot({ name }: { name: string }) {
  return (
    <svg className="cutout" viewBox="0 0 360 240" fill="#cfcfcf" aria-hidden="true">
      {shapeFor(name)}
    </svg>
  );
}
