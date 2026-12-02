import { describe, expect, it } from 'vitest';
import { shopLayout } from '../art/layout';
import { FRUITS, STARTER_FRUITS } from '../data/curriculum';
import { CUSTOMERS, STARTER_CUSTOMERS } from '../data/customers';
import { PRODUCTS, STARTER_PRODUCT } from '../data/products';
import { SHOP_DEPARTMENTS, SHOP_ITEMS, shopItem } from '../data/shop';
import {
  buyShopItem,
  openingDepartment,
  ownedDecorations,
  shopDepartments,
  shopEntryOf,
  shopOffer,
  shopPriceStars,
  unlockedCustomers,
  unlockedFruits,
  unlockedProducts,
} from './shop';
import { starBalance, type StarsState } from './stars';

const DECORATIONS: readonly string[] = ['cat', 'radio', 'dog', 'aquarium'];
/** Whatever is not bought is derived from what is: the record only ever holds purchases. */
function stars(earned: number, purchases: Record<string, number> = {}): StarsState {
  return { earned, purchases };
}

describe('shop catalogue', () => {
  it('has unique ids, namespaced by what they unlock', () => {
    const seen = new Set<string>();
    for (const item of SHOP_ITEMS) {
      expect(seen.has(item.id), `duplicate id ${item.id}`).toBe(false);
      seen.add(item.id);
      const prefix = item.kind === 'decoration' ? 'decor' : item.kind;
      expect(item.id.startsWith(`${prefix}.`), item.id).toBe(true);
      expect(item.label.length, item.id).toBeGreaterThan(2);
    }
  });

  it('prices everything between one and five stars', () => {
    // Five is the ceiling of "Chybí ti N hvězdiček": the manifest holds five whole sentences and
    // Czech will not let the sixth be stitched together at runtime (rule 7).
    for (const item of SHOP_ITEMS) {
      expect(item.price, item.id).toBeGreaterThanOrEqual(1);
      expect(item.price, item.id).toBeLessThanOrEqual(5);
      expect(Number.isInteger(item.price), item.id).toBe(true);
    }
  });

  it('offers the cheapest things first within every department', () => {
    for (const department of shopDepartments(stars(0))) {
      const prices = department.entries.map((entry) => entry.item.price);
      expect(prices, department.kind).toEqual([...prices].sort((a, b) => a - b));
    }
  });

  it('lists every kind of the catalogue as a department exactly once, and sells in each', () => {
    expect([...SHOP_DEPARTMENTS].sort()).toEqual(
      [...new Set(SHOP_ITEMS.map((i) => i.kind))].sort(),
    );
    expect(new Set(SHOP_DEPARTMENTS).size).toBe(SHOP_DEPARTMENTS.length);
  });

  it('unlocks something that really exists in the game', () => {
    // The discriminated union guards the TYPE of `unlocks`; this guards the VALUE – 'cat' is a
    // legal id of two different kinds, so a row could still point at the wrong table.
    for (const item of SHOP_ITEMS) {
      if (item.kind === 'fruit') expect(FRUITS, item.id).toContain(item.unlocks);
      if (item.kind === 'customer') expect(Object.keys(CUSTOMERS), item.id).toContain(item.unlocks);
      if (item.kind === 'decoration') expect(DECORATIONS, item.id).toContain(item.unlocks);
    }
  });

  it('finds a row by its id and nothing else', () => {
    expect(shopItem('fruit.raspberry')?.price).toBe(3);
    expect(shopItem('customer.frog')?.unlocks).toBe('frog');
    expect(shopItem('fruit.banana')).toBeNull();
    expect(shopItem('')).toBeNull();
    // A key from JSON carries Object.prototype; the lookup must not answer for it.
    expect(shopItem('toString')).toBeNull();
  });
});

describe('shopOffer', () => {
  it('puts everything out of reach on a brand new record', () => {
    const offer = shopOffer(stars(0));
    expect(offer).toHaveLength(SHOP_ITEMS.length);
    for (const entry of offer) {
      expect(entry.state, entry.item.id).toBe('short');
      expect(entry.missing, entry.item.id).toBe(entry.item.price);
    }
  });

  it('counts what is missing down to the last star', () => {
    expect(shopEntryOf(stars(2), 'fruit.raspberry')?.missing).toBe(1);
    expect(shopEntryOf(stars(2), 'fruit.raspberry')?.state).toBe('short');
    expect(shopEntryOf(stars(3), 'fruit.raspberry')?.state).toBe('affordable');
    expect(shopEntryOf(stars(3), 'fruit.raspberry')?.missing).toBe(0);
    expect(shopEntryOf(stars(4), 'customer.frog')?.missing).toBe(1);
  });

  it('marks what is bought as owned, whatever the balance says', () => {
    const after = stars(3, { 'fruit.raspberry': 3 });
    expect(starBalance(after)).toBe(0);
    const entry = shopEntryOf(after, 'fruit.raspberry');
    expect(entry?.state).toBe('owned');
    expect(entry?.missing).toBe(0);
  });

  it('counts the balance, not the stars earned', () => {
    // 7 earned − 3 paid for the flower = 4 left, so the frog at five is still one star away.
    const spent = stars(7, { 'fruit.raspberry': 3 });
    expect(shopEntryOf(spent, 'customer.frog')?.missing).toBe(1);
    expect(shopEntryOf(spent, 'decor.cat')?.state).toBe('short');
  });

  it('says nothing about a thing it does not sell', () => {
    expect(shopEntryOf(stars(99), 'fruit.banana')).toBeNull();
  });
});

describe('buyShopItem', () => {
  it('writes the price paid and leaves the stars earned alone', () => {
    const before = stars(3);
    const after = buyShopItem(before, 'fruit.raspberry');
    expect(after).toEqual({ earned: 3, purchases: { 'fruit.raspberry': 3 } });
    expect(starBalance(after!)).toBe(0);
  });

  it('refuses an unknown id, a second purchase and a price out of reach', () => {
    expect(buyShopItem(stars(99), 'fruit.banana')).toBeNull();
    expect(buyShopItem(stars(9, { 'fruit.raspberry': 3 }), 'fruit.raspberry')).toBeNull();
    expect(buyShopItem(stars(4), 'customer.frog')).toBeNull();
  });

  it('never touches the record it was given', () => {
    const before = stars(5);
    buyShopItem(before, 'fruit.raspberry');
    expect(before).toEqual({ earned: 5, purchases: {} });
  });

  it('lets the child spend everything she has, one thing after another', () => {
    // Exactly what the whole catalogue costs, so the last purchase leaves her at nought.
    let record = stars(SHOP_ITEMS.reduce((sum, item) => sum + item.price, 0));
    for (const item of SHOP_ITEMS) {
      const after = buyShopItem(record, item.id);
      expect(after, item.id).not.toBeNull();
      record = after!;
    }
    expect(starBalance(record)).toBe(0);
    expect(shopOffer(record).every((entry) => entry.state === 'owned')).toBe(true);
  });
});

describe('what a purchase unlocks', () => {
  it('starts with the three fruits and the three animals, and no decoration', () => {
    expect(unlockedFruits(stars(0))).toEqual(STARTER_FRUITS);
    expect(unlockedCustomers(stars(0))).toEqual(STARTER_CUSTOMERS);
    expect(ownedDecorations(stars(0))).toEqual([]);
  });

  it('adds the raspberry only once it is paid for', () => {
    expect(unlockedFruits(stars(9))).not.toContain('raspberry');
    expect(unlockedFruits(stars(9, { 'fruit.raspberry': 3 }))).toEqual([
      ...STARTER_FRUITS,
      'raspberry',
    ]);
  });

  it('adds the frog only once she is invited', () => {
    expect(unlockedCustomers(stars(9))).not.toContain('frog');
    expect(unlockedCustomers(stars(9, { 'customer.frog': 5 }))).toEqual([
      ...STARTER_CUSTOMERS,
      'frog',
    ]);
  });

  it('keeps the decorations in the order of the catalogue, whatever order they were bought in', () => {
    const bought = stars(20, { 'decor.radio': 5, 'decor.cat': 5 });
    expect(ownedDecorations(bought)).toEqual(['cat', 'radio']);
  });

  it('does not let a decoration into the kitchen or an animal onto the cake', () => {
    // 'cat' is a decoration id AND a customer id; the kind of the row is what decides.
    const bought = stars(20, { 'decor.cat': 5 });
    expect(unlockedCustomers(bought)).toEqual(STARTER_CUSTOMERS);
    expect(ownedDecorations(bought)).toEqual(['cat']);
    expect(unlockedFruits(bought)).toEqual(STARTER_FRUITS);
  });

  it('ignores keys it does not know, instead of falling over them', () => {
    // A record from a newer build, merged in from another device (STEP-13).
    const strange = stars(30, { 'fruit.mango': 4, 'decor.lamp': 2, toString: 1 });
    expect(unlockedFruits(strange)).toEqual(STARTER_FRUITS);
    expect(unlockedCustomers(strange)).toEqual(STARTER_CUSTOMERS);
    expect(ownedDecorations(strange)).toEqual([]);
  });
});

describe('shopPriceStars', () => {
  /** The entry the shelf would draw for `id` at this balance – null never happens for a real id. */
  function entry(earned: number, id: string, purchases: Record<string, number> = {}) {
    const found = shopEntryOf(stars(earned, purchases), id);
    if (!found) throw new Error(`no entry for ${id}`);
    return found;
  }

  it('gives a bought thing no price at all – a tick goes where the stars were', () => {
    expect(shopPriceStars(entry(9, 'decor.cat', { 'decor.cat': 5 }))).toEqual({
      filled: 0,
      empty: 0,
    });
  });

  it('fills every star of a price the child can pay', () => {
    expect(shopPriceStars(entry(9, 'customer.frog'))).toEqual({ filled: 5, empty: 0 });
    expect(shopPriceStars(entry(3, 'fruit.raspberry'))).toEqual({ filled: 3, empty: 0 });
  });

  it('leaves exactly the missing stars empty', () => {
    // Four stars and a frog for five: ★★★★☆, and "chybí ti jedna hvězdička".
    expect(shopPriceStars(entry(4, 'customer.frog'))).toEqual({ filled: 4, empty: 1 });
    expect(shopPriceStars(entry(0, 'customer.frog'))).toEqual({ filled: 0, empty: 5 });
  });

  it('matches the worked example from the step plan', () => {
    const purchases = { 'fruit.raspberry': 3 };
    // earned 7, three of them spent on the raspberry: the balance is four.
    expect(starBalance(stars(7, purchases))).toBe(4);
    expect(shopPriceStars(entry(7, 'fruit.raspberry', purchases))).toEqual({ filled: 0, empty: 0 });
    expect(shopPriceStars(entry(7, 'customer.frog', purchases))).toEqual({ filled: 4, empty: 1 });
    expect(shopPriceStars(entry(7, 'decor.cat', purchases))).toEqual({ filled: 4, empty: 1 });
  });

  it('always draws the whole price, whatever the balance', () => {
    for (const item of SHOP_ITEMS) {
      for (const earned of [0, 1, item.price - 1, item.price, item.price + 1]) {
        const price = shopPriceStars(entry(earned, item.id));
        expect(price.filled + price.empty, `${item.id} at ${earned}`).toBe(item.price);
        expect(price.empty, `${item.id} at ${earned}`).toBe(entry(earned, item.id).missing);
        expect(price.filled).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('unlockedProducts (STEP-17)', () => {
  it('is the cake alone before anything is bought', () => {
    expect(unlockedProducts(stars(0))).toEqual(['cake']);
    expect(unlockedProducts(stars(20))).toEqual(['cake']); // stars are not a purchase
  });

  it('adds the ice cream once it is bought', () => {
    expect(unlockedProducts(stars(0, { 'product.icecream': 5 }))).toEqual(['cake', 'icecream']);
  });

  it('skips a key that is in no catalogue and still returns the cake (rule 2)', () => {
    const strange = stars(0, { 'product.spaceship': 5, nonsense: 1 });
    expect(unlockedProducts(strange)).toEqual(['cake']);
  });

  it('never returns the same product twice', () => {
    const bought = unlockedProducts(stars(0, { 'product.icecream': 5 }));
    expect(new Set(bought).size).toBe(bought.length);
    expect(bought).toContain(STARTER_PRODUCT);
  });

  it('can only ever return products that are in the catalogue', () => {
    const known = new Set(PRODUCTS.map((product) => product.id));
    for (const id of unlockedProducts(stars(0, { 'product.icecream': 5 }))) {
      expect(known.has(id), id).toBe(true);
    }
  });

  it('sells the ice cream for five stars, and only once', () => {
    expect(shopItem('product.icecream')?.price).toBe(5);
    const bought = buyShopItem(stars(5), 'product.icecream');
    expect(bought).not.toBeNull();
    expect(starBalance(bought!)).toBe(0);
    expect(buyShopItem(bought!, 'product.icecream')).toBeNull();
    expect(buyShopItem(stars(4), 'product.icecream')).toBeNull();
  });

  it('adds the pancakes as the third product, for five stars (STEP-18)', () => {
    expect(shopItem('product.pancakes')?.price).toBe(5);
    const bought = buyShopItem(stars(5), 'product.pancakes');
    expect(bought).not.toBeNull();
    expect(starBalance(bought!)).toBe(0);
    expect(buyShopItem(bought!, 'product.pancakes')).toBeNull();
    expect(buyShopItem(stars(4), 'product.pancakes')).toBeNull();
    // In the order of the catalogue, whatever order the purchases were made in.
    const all = { 'product.pancakes': 5, 'product.icecream': 5 };
    expect(unlockedProducts(stars(0, all))).toEqual(['cake', 'icecream', 'pancakes']);
  });

  it('keeps every department inside the shelf of the shop', () => {
    // `drawShelf()` reads `layout.goods[index]` and hides a row it has no cell for: a seventh item
    // of one kind would be invisible and unbuyable, and nothing would throw. A new thing runs into
    // this line, not into a silent hole on the shelf.
    for (const department of shopDepartments(stars(0))) {
      expect(department.entries.length, department.kind).toBeLessThanOrEqual(
        shopLayout(1024).goods.length,
      );
    }
  });
});

describe('shopDepartments (STEP-32)', () => {
  const allFruit = { 'fruit.raspberry': 3, 'fruit.pear': 3, 'fruit.mandarin': 3 };
  const layout = (earned: number, purchases: Record<string, number> = {}) =>
    shopDepartments(stars(earned, purchases)).map((d) => [d.kind, d.hasAffordable]);

  it('follows SHOP_DEPARTMENTS and holds every row of the offer once, in catalogue order', () => {
    const departments = shopDepartments(stars(0));
    expect(departments.map((d) => d.kind)).toEqual([...SHOP_DEPARTMENTS]);
    const ids = departments.flatMap((d) => d.entries.map((e) => e.item.id));
    expect([...ids].sort()).toEqual(
      shopOffer(stars(0))
        .map((e) => e.item.id)
        .sort(),
    );
    for (const department of departments) {
      const inCatalogue = SHOP_ITEMS.filter((i) => i.kind === department.kind).map((i) => i.id);
      expect(department.entries.map((e) => e.item.id)).toEqual(inCatalogue);
    }
  });

  it('puts the star on a department only where something can be bought now', () => {
    expect(layout(0)).toEqual([
      ['fruit', false],
      ['customer', false],
      ['decoration', false],
      ['product', false],
    ]);
    expect(layout(4)).toEqual([
      ['fruit', true],
      ['customer', false],
      ['decoration', false],
      ['product', false],
    ]);
    expect(layout(14, allFruit)).toEqual([
      ['fruit', false],
      ['customer', true],
      ['decoration', true],
      ['product', true],
    ]);
    const everything = Object.fromEntries(SHOP_ITEMS.map((item) => [item.id, item.price]));
    expect(layout(99, everything).every(([, star]) => star === false)).toBe(true);
  });

  it('ignores a purchase key that is in no catalogue', () => {
    // The unknown purchase is not an owned row, so no department changes shape because of it.
    const strange = shopDepartments(stars(4, { 'fruit.banana': 0, toString: 0 }));
    expect(strange.map((d) => d.entries.map((e) => e.state))).toEqual(
      shopDepartments(stars(4)).map((d) => d.entries.map((e) => e.state)),
    );
  });
});

describe('the kitchen toys department (STEP-35)', () => {
  it('holds the cat, the radio, the dog and the aquarium, in the order of the catalogue', () => {
    const toys = shopDepartments(stars(0)).find((d) => d.kind === 'decoration');
    expect(toys?.entries.map((e) => e.item.id)).toEqual([
      'decor.cat',
      'decor.radio',
      'decor.dog',
      'decor.aquarium',
    ]);
    expect(ownedDecorations(stars(9, { 'decor.dog': 5 }))).toEqual(['dog']);
  });
});

describe('the fruit department (STEP-34)', () => {
  it('holds the raspberry, the pear and the mandarin, three empty stars each at zero', () => {
    const fruit = shopDepartments(stars(0))[0];
    expect(fruit?.kind).toBe('fruit');
    expect(fruit?.entries.map((e) => e.item.id)).toEqual([
      'fruit.raspberry',
      'fruit.pear',
      'fruit.mandarin',
    ]);
    for (const entry of fruit?.entries ?? []) {
      expect(shopPriceStars(entry)).toEqual({ filled: 0, empty: 3 });
    }
  });

  it('is one star short with two stars and unlocks the fruit once bought', () => {
    expect(shopEntryOf(stars(2), 'fruit.pear')).toMatchObject({ state: 'short', missing: 1 });
    const bought = buyShopItem(stars(3), 'fruit.pear');
    expect(bought?.purchases).toEqual({ 'fruit.pear': 3 });
    expect(unlockedFruits(bought!)).toContain('pear');
    expect(buyShopItem(bought!, 'fruit.pear')).toBeNull();
  });
});

describe('the animals department (STEP-33)', () => {
  it('holds the frog and the four new animals in that order', () => {
    const customers = shopDepartments(stars(0)).find((d) => d.kind === 'customer');
    expect(customers?.entries.map((e) => e.item.id)).toEqual([
      'customer.frog',
      'customer.fox',
      'customer.hedgehog',
      'customer.owl',
      'customer.pig',
    ]);
  });

  it('is one star short with four stars and refuses a second purchase', () => {
    expect(shopEntryOf(stars(4), 'customer.fox')).toMatchObject({ state: 'short', missing: 1 });
    expect(buyShopItem(stars(9, { 'customer.fox': 5 }), 'customer.fox')).toBeNull();
  });
});

const ALL_FRUIT = { 'fruit.raspberry': 3, 'fruit.pear': 3, 'fruit.mandarin': 3 };

describe('openingDepartment (STEP-32)', () => {
  it('opens on the first department with something affordable', () => {
    expect(openingDepartment(stars(4))).toBe('fruit');
    expect(openingDepartment(stars(14, ALL_FRUIT))).toBe('customer');
  });

  it('opens on the first with something not owned when nothing is affordable', () => {
    expect(openingDepartment(stars(0))).toBe('fruit');
    expect(
      openingDepartment(stars(0, { 'fruit.raspberry': 0, 'fruit.pear': 0, 'fruit.mandarin': 0 })),
    ).toBe('customer');
  });

  it('opens on the first department when everything is owned', () => {
    const everything = Object.fromEntries(SHOP_ITEMS.map((item) => [item.id, item.price]));
    expect(openingDepartment(stars(99, everything))).toBe(SHOP_DEPARTMENTS[0]);
  });
});
