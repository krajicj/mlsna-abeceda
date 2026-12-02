/**
 * The owl behind the counter: two big eyes in pale discs and a brass beak.
 * Built like `frog.ts` and `bear.ts`: the 260×320 customer box, the body clipped at y = 300 (the
 * counter line, its 4 px outline hides the cut) and the feet drawn below the clip so they rest on
 * the worktop. Bought in the shop (STEP-33); the mouth is where `CUSTOMERS.owl.mouth` says.
 */
import { INK, PALETTE, stroke, svg } from './svg';

export const OWL_WIDTH = 260;
export const OWL_HEIGHT = 320;

const back = `
  <path d="M30 262 Q-2 200 30 150 L56 196 Z" fill="${PALETTE.owlDark}" ${stroke(5)}></path>
  <path d="M230 262 Q262 200 230 150 L204 196 Z" fill="${PALETTE.owlDark}" ${stroke(5)}></path>
`;

const body = `
  <ellipse cx="130" cy="262" rx="90" ry="84" fill="${PALETTE.owl}" ${stroke(5)}></ellipse>
  <ellipse cx="130" cy="278" rx="56" ry="54" fill="${PALETTE.owlLight}"></ellipse>
  <path d="M104 262 Q116 272 128 262 M132 262 Q144 272 156 262 M118 286 Q130 296 142 286" fill="none" stroke="${PALETTE.owl}" stroke-width="4" stroke-linecap="round"></path>
`;

const head = `
  <path d="M46 96 L38 24 L104 62 Z" fill="${PALETTE.owl}" ${stroke(5)}></path>
  <path d="M214 96 L222 24 L156 62 Z" fill="${PALETTE.owl}" ${stroke(5)}></path>
  <ellipse cx="130" cy="124" rx="88" ry="72" fill="${PALETTE.owl}" ${stroke(5)}></ellipse>
  <circle cx="92" cy="116" r="34" fill="${PALETTE.owlLight}" ${stroke(4)}></circle>
  <circle cx="168" cy="116" r="34" fill="${PALETTE.owlLight}" ${stroke(4)}></circle>
  <circle cx="94" cy="118" r="18" fill="${PALETTE.white}" ${stroke(3)}></circle>
  <circle cx="166" cy="118" r="18" fill="${PALETTE.white}" ${stroke(3)}></circle>
  <circle cx="96" cy="120" r="9" fill="${INK}"></circle>
  <circle cx="164" cy="120" r="9" fill="${INK}"></circle>
  <circle cx="99" cy="116" r="3" fill="${PALETTE.white}"></circle>
  <circle cx="167" cy="116" r="3" fill="${PALETTE.white}"></circle>
  <path d="M116 146 L144 146 L130 174 Z" fill="${PALETTE.brass}" ${stroke(4)}></path>
  <circle cx="64" cy="162" r="9" fill="${PALETTE.blush}" fill-opacity="0.55"></circle>
  <circle cx="196" cy="162" r="9" fill="${PALETTE.blush}" fill-opacity="0.55"></circle>
`;

const feet = `
  <path d="M60 306 Q60 292 78 292 Q96 292 96 306 Z M164 306 Q164 292 182 292 Q200 292 200 306 Z" fill="${PALETTE.brass}" ${stroke(4)}></path>
`;

/** The waiting owl; one drawing, the same states the bear has (none of its own). */
export function owl(): string {
  return svg({
    viewBox: `0 0 ${OWL_WIDTH} ${OWL_HEIGHT}`,
    width: OWL_WIDTH,
    height: OWL_HEIGHT,
    children: `
      <defs><clipPath id="owl-above-counter"><rect x="0" y="0" width="260" height="300"></rect></clipPath></defs>
      <g clip-path="url(#owl-above-counter)">${back}${body}${head}</g>
      ${feet}
    `,
  });
}
