/**
 * The fox behind the counter: pointed ears, a cream muzzle and a white-tipped tail.
 * Built like `frog.ts` and `bear.ts`: the 260×320 customer box, the body clipped at y = 300 (the
 * counter line, its 4 px outline hides the cut) and the feet drawn below the clip so they rest on
 * the worktop. Bought in the shop (STEP-33); the mouth is where `CUSTOMERS.fox.mouth` says.
 */
import { INK, PALETTE, stroke, svg } from './svg';

export const FOX_WIDTH = 260;
export const FOX_HEIGHT = 320;

const back = `
  <path d="M190 250 Q262 230 250 170 Q244 150 226 168 Q232 196 176 224 Z" fill="${PALETTE.furFox}" ${stroke(5)}></path>
  <path d="M250 170 Q244 150 226 168 Q238 176 250 170 Z" fill="${PALETTE.furFoxLight}" ${stroke(4)}></path>
`;

const body = `
  <ellipse cx="130" cy="266" rx="86" ry="80" fill="${PALETTE.furFox}" ${stroke(5)}></ellipse>
  <ellipse cx="130" cy="276" rx="48" ry="52" fill="${PALETTE.furFoxLight}"></ellipse>
`;

const head = `
  <path d="M52 92 L48 18 L112 60 Z" fill="${PALETTE.furFox}" ${stroke(5)}></path>
  <path d="M208 92 L212 18 L148 60 Z" fill="${PALETTE.furFox}" ${stroke(5)}></path>
  <path d="M64 80 L62 40 L96 62 Z" fill="${PALETTE.furFoxDark}"></path>
  <path d="M196 80 L198 40 L164 62 Z" fill="${PALETTE.furFoxDark}"></path>
  <path d="M40 134 Q40 62 130 62 Q220 62 220 134 Q220 196 130 206 Q40 196 40 134 Z" fill="${PALETTE.furFox}" ${stroke(5)}></path>
  <path d="M40 140 Q86 196 130 150 Q174 196 220 140 Q214 198 130 208 Q46 198 40 140 Z" fill="${PALETTE.furFoxLight}"></path>
  <circle cx="98" cy="118" r="8" fill="${INK}"></circle>
  <circle cx="162" cy="118" r="8" fill="${INK}"></circle>
  <circle cx="101" cy="115" r="2.5" fill="${PALETTE.white}"></circle>
  <circle cx="165" cy="115" r="2.5" fill="${PALETTE.white}"></circle>
  <ellipse cx="130" cy="150" rx="14" ry="10" fill="${INK}"></ellipse>
  <path d="M130 160 V172 M112 176 Q130 188 148 176" fill="none" ${stroke(4)}></path>
  <circle cx="74" cy="152" r="10" fill="${PALETTE.blush}" fill-opacity="0.55"></circle>
  <circle cx="186" cy="152" r="10" fill="${PALETTE.blush}" fill-opacity="0.55"></circle>
`;

const feet = `
  <ellipse cx="82" cy="304" rx="30" ry="15" fill="${PALETTE.furFoxDark}" ${stroke(4)}></ellipse>
  <ellipse cx="178" cy="304" rx="30" ry="15" fill="${PALETTE.furFoxDark}" ${stroke(4)}></ellipse>
`;

/** The waiting fox; one drawing, the same states the bear has (none of its own). */
export function fox(): string {
  return svg({
    viewBox: `0 0 ${FOX_WIDTH} ${FOX_HEIGHT}`,
    width: FOX_WIDTH,
    height: FOX_HEIGHT,
    children: `
      <defs><clipPath id="fox-above-counter"><rect x="0" y="0" width="260" height="300"></rect></clipPath></defs>
      <g clip-path="url(#fox-above-counter)">${back}${body}${head}</g>
      ${feet}
    `,
  });
}
