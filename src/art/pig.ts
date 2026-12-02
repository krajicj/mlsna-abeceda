/**
 * The piglet behind the counter: a round snout, floppy ears and a curly tail.
 * Built like `frog.ts` and `bear.ts`: the 260×320 customer box, the body clipped at y = 300 (the
 * counter line, its 4 px outline hides the cut) and the feet drawn below the clip so they rest on
 * the worktop. Bought in the shop (STEP-33); the mouth is where `CUSTOMERS.pig.mouth` says.
 */
import { INK, PALETTE, stroke, svg } from './svg';

export const PIG_WIDTH = 260;
export const PIG_HEIGHT = 320;

const back = `
  <path d="M206 250 Q252 244 246 214 Q242 196 224 206 Q236 214 218 226" fill="none" stroke="${PALETTE.pigDark}" stroke-width="9" stroke-linecap="round"></path>
`;

const body = `
  <ellipse cx="130" cy="266" rx="88" ry="80" fill="${PALETTE.pig}" ${stroke(5)}></ellipse>
  <ellipse cx="130" cy="278" rx="50" ry="50" fill="${PALETTE.pigLight}"></ellipse>
`;

const head = `
  <path d="M52 84 Q30 52 62 36 Q96 44 100 76 Z" fill="${PALETTE.pigDark}" ${stroke(5)}></path>
  <path d="M208 84 Q230 52 198 36 Q164 44 160 76 Z" fill="${PALETTE.pigDark}" ${stroke(5)}></path>
  <ellipse cx="130" cy="130" rx="88" ry="74" fill="${PALETTE.pig}" ${stroke(5)}></ellipse>
  <ellipse cx="130" cy="152" rx="40" ry="30" fill="${PALETTE.pigDark}" ${stroke(5)}></ellipse>
  <ellipse cx="116" cy="152" rx="6" ry="9" fill="${INK}"></ellipse>
  <ellipse cx="144" cy="152" rx="6" ry="9" fill="${INK}"></ellipse>
  <circle cx="96" cy="112" r="8" fill="${INK}"></circle>
  <circle cx="164" cy="112" r="8" fill="${INK}"></circle>
  <circle cx="99" cy="109" r="2.5" fill="${PALETTE.white}"></circle>
  <circle cx="167" cy="109" r="2.5" fill="${PALETTE.white}"></circle>
  <path d="M104 190 Q130 204 156 190" fill="none" ${stroke(4)}></path>
  <circle cx="70" cy="146" r="11" fill="${PALETTE.blush}" fill-opacity="0.55"></circle>
  <circle cx="190" cy="146" r="11" fill="${PALETTE.blush}" fill-opacity="0.55"></circle>
`;

const feet = `
  <ellipse cx="82" cy="304" rx="30" ry="15" fill="${PALETTE.pigDark}" ${stroke(4)}></ellipse>
  <ellipse cx="178" cy="304" rx="30" ry="15" fill="${PALETTE.pigDark}" ${stroke(4)}></ellipse>
`;

/** The waiting pig; one drawing, the same states the bear has (none of its own). */
export function pig(): string {
  return svg({
    viewBox: `0 0 ${PIG_WIDTH} ${PIG_HEIGHT}`,
    width: PIG_WIDTH,
    height: PIG_HEIGHT,
    children: `
      <defs><clipPath id="pig-above-counter"><rect x="0" y="0" width="260" height="300"></rect></clipPath></defs>
      <g clip-path="url(#pig-above-counter)">${back}${body}${head}</g>
      ${feet}
    `,
  });
}
