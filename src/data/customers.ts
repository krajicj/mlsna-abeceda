/**
 * The animals that come to the kitchen (docs/navrh-hry.md ch. 6). One row = one customer: the id
 * the game passes around, the Czech name the child will hear once the album exists (M3), and where
 * the cake disappears when the animal eats it.
 *
 * The customers do not speak. Each one has a `hello` and a `yum` in `data/sfx.ts` - a grunt, a
 * squeak, a meow - and the narrator stays the only voice in the game, so the child can always tell
 * who is talking to them (rozhodnutí autora, srpen 2026).
 *
 * CAREFUL: read by plain Node too (type stripping), so this file stays import-free - the same rule
 * as curriculum.ts and sfx.ts.
 */
export type CustomerId = 'bear' | 'rabbit' | 'cat' | 'frog' | 'fox' | 'hedgehog' | 'owl' | 'pig';

export interface Customer {
  readonly id: CustomerId;
  /** Czech name for the child (album and shop in M3); game content, hence Czech. */
  readonly label: string;
  /**
   * Where the cake vanishes, as a fraction of the animal's own 260x320 drawing. A fraction and not
   * pixels: every muzzle sits somewhere else, and the finale must not know one animal by heart.
   */
  readonly mouth: { readonly x: number; readonly y: number };
}

export const CUSTOMERS: Readonly<Record<CustomerId, Customer>> = {
  bear: { id: 'bear', label: 'medvídek', mouth: { x: 0.5, y: 0.469 } },
  rabbit: { id: 'rabbit', label: 'zajíček', mouth: { x: 0.5, y: 0.506 } },
  cat: { id: 'cat', label: 'kočička', mouth: { x: 0.5, y: 0.488 } },
  /** Bought in the shop for five stars (STEP-15); a wide mouth sits higher than a muzzle. */
  frog: { id: 'frog', label: 'žabka', mouth: { x: 0.5, y: 0.472 } },
  /** The four animals of STEP-33, bought for five stars each. */
  fox: { id: 'fox', label: 'liška', mouth: { x: 0.5, y: 0.55 } },
  hedgehog: { id: 'hedgehog', label: 'ježek', mouth: { x: 0.5, y: 0.55 } },
  owl: { id: 'owl', label: 'sovička', mouth: { x: 0.5, y: 0.5 } },
  pig: { id: 'pig', label: 'prasátko', mouth: { x: 0.5, y: 0.6 } },
};

/** Who is in the game from the first order (návrh kap. 6); more animals arrive with the shop. */
export const STARTER_CUSTOMERS: readonly CustomerId[] = ['bear', 'rabbit', 'cat'];

/** `hasOwnProperty` and not `in`: a key from JSON carries Object.prototype, so `in` would claim
 *  'toString' is a customer. Reading the table keeps another animal down to one row above. */
export function isCustomerId(value: string): value is CustomerId {
  return Object.prototype.hasOwnProperty.call(CUSTOMERS, value);
}
