/**
 * The hedgehog behind the counter: a back of spikes round a soft round face.
 * Built like `frog.ts` and `bear.ts`: the 260×320 customer box, the body clipped at y = 300 (the
 * counter line, its 4 px outline hides the cut) and the feet drawn below the clip so they rest on
 * the worktop. Bought in the shop (STEP-33); the mouth is where `CUSTOMERS.hedgehog.mouth` says.
 */
import { INK, PALETTE, stroke, svg } from './svg';

export const HEDGEHOG_WIDTH = 260;
export const HEDGEHOG_HEIGHT = 320;

const back = `
  <path d="M30 238 L14 208 L40 214 L28 180 L56 192 L50 152 L80 172 L84 130 L108 156 L130 118 L152 156 L176 130 L180 172 L210 152 L204 192 L232 180 L220 214 L246 208 L230 238 Z" fill="${PALETTE.hedgehogSpikes}" ${stroke(5)}></path>
`;

const body = `
  <ellipse cx="130" cy="266" rx="86" ry="80" fill="${PALETTE.hedgehogSpikes}" ${stroke(5)}></ellipse>
  <ellipse cx="130" cy="276" rx="50" ry="52" fill="${PALETTE.hedgehogFace}"></ellipse>
`;

const head = `
  <ellipse cx="60" cy="112" rx="18" ry="22" fill="${PALETTE.hedgehogFace}" ${stroke(5)}></ellipse>
  <ellipse cx="200" cy="112" rx="18" ry="22" fill="${PALETTE.hedgehogFace}" ${stroke(5)}></ellipse>
  <path d="M46 150 Q46 82 130 82 Q214 82 214 150 Q214 200 130 206 Q46 200 46 150 Z" fill="${PALETTE.hedgehogFace}" ${stroke(5)}></path>
  <path d="M52 112 Q130 52 208 112 Q196 76 130 72 Q64 76 52 112 Z" fill="${PALETTE.hedgehogSpikes}" ${stroke(4)}></path>
  <circle cx="100" cy="132" r="8" fill="${INK}"></circle>
  <circle cx="160" cy="132" r="8" fill="${INK}"></circle>
  <circle cx="103" cy="129" r="2.5" fill="${PALETTE.white}"></circle>
  <circle cx="163" cy="129" r="2.5" fill="${PALETTE.white}"></circle>
  <ellipse cx="130" cy="156" rx="12" ry="9" fill="${INK}"></ellipse>
  <path d="M112 172 Q130 184 148 172" fill="none" ${stroke(4)}></path>
  <circle cx="78" cy="160" r="10" fill="${PALETTE.blush}" fill-opacity="0.55"></circle>
  <circle cx="182" cy="160" r="10" fill="${PALETTE.blush}" fill-opacity="0.55"></circle>
`;

const feet = `
  <ellipse cx="84" cy="304" rx="28" ry="14" fill="${PALETTE.hedgehogFace}" ${stroke(4)}></ellipse>
  <ellipse cx="176" cy="304" rx="28" ry="14" fill="${PALETTE.hedgehogFace}" ${stroke(4)}></ellipse>
`;

/** The waiting hedgehog; one drawing, the same states the bear has (none of its own). */
export function hedgehog(): string {
  return svg({
    viewBox: `0 0 ${HEDGEHOG_WIDTH} ${HEDGEHOG_HEIGHT}`,
    width: HEDGEHOG_WIDTH,
    height: HEDGEHOG_HEIGHT,
    children: `
      <defs><clipPath id="hedgehog-above-counter"><rect x="0" y="0" width="260" height="300"></rect></clipPath></defs>
      <g clip-path="url(#hedgehog-above-counter)">${back}${body}${head}</g>
      ${feet}
    `,
  });
}
