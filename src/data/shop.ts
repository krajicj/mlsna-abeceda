/**
 * What the shop sells (docs/navrh-hry.md kap. 7). One row = one thing the child can buy with the
 * stars she has earned: its price, the Czech name a grown-up reads in the plan, and what the
 * purchase unlocks in the game. The catalogue is DATA – it knows nothing about drawing, so the
 * shelf (STEP-16) decides what a row looks like and this file survives every change of the scene.
 *
 * The ids are namespaced and they are FOREVER: they are the keys in `stars.purchases`, so renaming
 * one would take a bought thing away from the child (CLAUDE.md rule 4). Nor is an id ever reused
 * for something else.
 *
 * CAREFUL: read by plain Node too (the generator, type stripping) through `lines.cs.ts`, so this
 * file may only ever use `import type` – the same rule as curriculum.ts and sfx.ts.
 */
import type { FruitKind } from './curriculum';
import type { CustomerId } from './customers';
import type { ProductId } from './products';

export type ShopItemKind = 'fruit' | 'customer' | 'decoration' | 'product';

/**
 * Things bought for the kitchen. They are not furniture: each of them ANSWERS A TAP (návrh 7.3a) –
 * the cat meows, the radio plays a few notes. Wall decorations (a window, curtains, a flower) were
 * dropped in STEP-16: a 1024×768 stage has no free wall that would not clash with the order bubble,
 * the counting pills or the shelves, and something that only sits there adds nothing anyway.
 */
export type DecorationId = 'cat' | 'radio' | 'dog' | 'aquarium';

/**
 * Every id in the catalogue, as a closed union: the table of sentences in `lines.cs.ts` is keyed
 * by it, so a new item without a "chceš koupit" sentence does not compile.
 */
export type ShopItemId =
  | 'fruit.raspberry'
  | 'fruit.pear'
  | 'fruit.mandarin'
  | 'customer.frog'
  | 'customer.fox'
  | 'customer.hedgehog'
  | 'customer.owl'
  | 'customer.pig'
  | 'decor.cat'
  | 'decor.radio'
  | 'decor.dog'
  | 'decor.aquarium'
  | 'product.icecream'
  | 'product.pancakes';

/** The part every row has, whatever it sells. */
interface ShopItemBase {
  /** Stable key in `stars.purchases`; never renamed and never used a second time. */
  readonly id: ShopItemId;
  /** Price in stars. The price PAID is stored with the purchase, so a later change rewrites nothing. */
  readonly price: number;
  /** Czech name (game content) – for the album and the parent corner; never written on screen. */
  readonly label: string;
}

/**
 * A discriminated union, exactly like `OrderItem` in `game/orders.ts`: `kind` decides what may
 * stand in `unlocks`. A flat union of the four id types would let a `kind: 'fruit'` row unlock a
 * flower – and 'cat' is a legal value of two different kinds at once (the cat on the shelf and the
 * cat that comes to the counter).
 */
export type ShopItem =
  | (ShopItemBase & { readonly kind: 'fruit'; readonly unlocks: FruitKind })
  | (ShopItemBase & { readonly kind: 'customer'; readonly unlocks: CustomerId })
  | (ShopItemBase & { readonly kind: 'decoration'; readonly unlocks: DecorationId })
  | (ShopItemBase & { readonly kind: 'product'; readonly unlocks: ProductId });

/**
 * The shelf offers them in this order – the cheapest first, so the first thing the child can afford
 * is the first thing she sees. Nothing here costs more than five stars: "chybí ti N hvězdiček" is
 * five whole sentences and Czech has no sixth one (rule 7).
 *
 * The shelf has six places PER DEPARTMENT (STEP-32): a seventh row of one kind would be drawn
 * nowhere and could not be bought, silently (`drawShelf()` skips a cell it has not got). A test in
 * `game/shop.test.ts` holds every department to the shelf, so a new thing runs into the limit there
 * and not on the screen. Within a department the order is the cheapest first.
 */
export const SHOP_ITEMS: readonly ShopItem[] = [
  { id: 'fruit.raspberry', kind: 'fruit', price: 3, label: 'maliny', unlocks: 'raspberry' },
  { id: 'fruit.pear', kind: 'fruit', price: 3, label: 'hrušky', unlocks: 'pear' },
  { id: 'fruit.mandarin', kind: 'fruit', price: 3, label: 'mandarinky', unlocks: 'mandarin' },
  { id: 'customer.frog', kind: 'customer', price: 5, label: 'žabka', unlocks: 'frog' },
  { id: 'customer.fox', kind: 'customer', price: 5, label: 'liška', unlocks: 'fox' },
  { id: 'customer.hedgehog', kind: 'customer', price: 5, label: 'ježek', unlocks: 'hedgehog' },
  { id: 'customer.owl', kind: 'customer', price: 5, label: 'sovička', unlocks: 'owl' },
  { id: 'customer.pig', kind: 'customer', price: 5, label: 'prasátko', unlocks: 'pig' },
  { id: 'decor.cat', kind: 'decoration', price: 5, label: 'kočička', unlocks: 'cat' },
  { id: 'decor.radio', kind: 'decoration', price: 5, label: 'rádio', unlocks: 'radio' },
  { id: 'decor.dog', kind: 'decoration', price: 5, label: 'pejsek', unlocks: 'dog' },
  { id: 'decor.aquarium', kind: 'decoration', price: 5, label: 'akvárium', unlocks: 'aquarium' },
  { id: 'product.icecream', kind: 'product', price: 5, label: 'zmrzlinka', unlocks: 'icecream' },
  { id: 'product.pancakes', kind: 'product', price: 5, label: 'palačinky', unlocks: 'pancakes' },
];

/**
 * The shop is split by kind (STEP-32): this is the order of the signs over the shelf, left to
 * right. A department IS a `ShopItemKind` – the kind already says what a row unlocks, so a second
 * "where does it belong" field would be a second truth about the same thing.
 */
export const SHOP_DEPARTMENTS: readonly ShopItemKind[] = [
  'fruit',
  'customer',
  'decoration',
  'product',
];

const BY_ID: ReadonlyMap<string, ShopItem> = new Map(SHOP_ITEMS.map((item) => [item.id, item]));

/** null for anything that is not in the catalogue – a typo, or a key from a newer build. */
export function shopItem(id: string): ShopItem | null {
  return BY_ID.get(id) ?? null;
}
