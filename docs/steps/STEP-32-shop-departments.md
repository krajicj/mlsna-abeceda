# STEP-32 · Obchůdek: oddělení s cedulemi

Status: done
Milník: M3 · Po: [STEP-16](./STEP-16-shop-scene-and-decorations.md), [STEP-18](./STEP-18-pancakes-third-product.md) · Plán: [plan.md](../plan.md) · Návrh: [navrh-hry.md](../navrh-hry.md) kap. 7 (body 3, 3b, 3c)

## Shrnutí

Regál obchůdku má šest míst a STEP-18 je zaplnil. Dcera má všechno koupené, takže nakupování,
které ji na hře baví nejvíc, nemá kam růst. Tenhle krok rozdělí obchůdek na **čtyři oddělení podle
druhu zboží** (ovoce, zvířátka, hračky do kuchyně, dobroty). Nad regálem visí čtyři cedule
s obrázkem, klepnutí na ceduli přepne regál a vypravěč řekne, kde jsme. Každé oddělení má svých
šest míst. **Hvězdička na ceduli** ukazuje oddělení, kde si dcera může něco koupit hned teď.

Krok nepřidává zboží. Dnešních šest věcí se rozdělí 1 / 1 / 2 / 2. Místo dělá pro druhou várku
zboží z návrhu kap. 7 bod 3c: noví zákazníci (STEP-33), nové ovoce (STEP-34), hračky do kuchyně
(STEP-35) a koktejl (STEP-19). Přidá 4 hlášky (`shop.department.*`, 84 znaků).

## Rozsah

**V rozsahu**

- Data: pořadí oddělení `SHOP_DEPARTMENTS` v `src/data/shop.ts` (oddělení = `ShopItemKind`).
- Logika (`src/game/shop.ts`): `shopDepartments()`, `openingDepartment()`.
- Hlas: 4 věty oddělení v manifestu, `shopDepartmentSpeech()`, preload v `shopPreload()`.
- Geometrie: čtyři cedule v `shopLayout()` (`departments`).
- Kresba: `shopDepartmentTab()` v `src/art/shop.ts` (cedule, obrázek oddělení, hvězdička).
- Scéna obchůdku: cedule, přepínání oddělení, regál kreslí jen vybrané oddělení, prázdné buňky
  jsou skryté a hvězdičky na cedulích se po nákupu přepočítají.
- Testy: logika, manifest, řeč, layout, kresba. Tři dnešní testy hlídají „katalog ≤ 6“
  a „nejlevnější první“ pro celý katalog. Upraví se tak, aby platily **pro každé oddělení
  zvlášť**, a každé pravidlo bude mít jediný test (rozhodnutí 7).
- Komentáře, které po kroku přestanou platit, se opraví: `data/shop.ts` (u `SHOP_ITEMS`,
  „the shelf has six places…“), `art/layout.ts` (`GOOD_COLUMNS`, „the six rows of the catalogue“),
  hlavička `scenes/shop/index.ts` a komentář v `shopPreload()`.
- Generování 4 nových hlášek (`docker compose run --rm voice`, přírůstkové).

**Mimo rozsah**

- Nové zboží (STEP-33 až 35, STEP-19), nové zvuky a ceny nad 5 ★.
- Ukládání vybraného oddělení. Vybrané oddělení drží jen scéna v paměti a nemění formát save.
- Šipky nebo stránkování uvnitř oddělení. Oddělení se sedmou věcí zastaví test, ne obrazovka.
- Změny kuchyně (pilulka s košíkem, výzdoba, police): kuchyně se nehne o pixel.
- Zvuk při přepnutí oddělení kromě věty vypravěče.

## Implementace

**Soubory**

```
src/data/shop.ts              (změna) SHOP_DEPARTMENTS, komentář u SHOP_ITEMS
src/data/lines.cs.ts          (změna) SHOP_DEPARTMENT_TEXTS, shopDepartmentLine(), 4 hlášky
src/data/lines.cs.test.ts     (změna) počet 500 → 504, texty a id oddělení
src/game/shop.ts              (změna) ShopDepartment, shopDepartments(), openingDepartment()
src/game/shop.test.ts         (změna) testy oddělení; dva testy převedené na oddělení
src/game/speech.ts            (změna) shopDepartmentSpeech(), shopPreload() + oddělení
src/game/speech.test.ts       (změna) oddělení v preloadu a řeči
src/art/layout.ts             (změna) DEPARTMENT_TAB_* konstanty, ShopLayout.departments, komentář GOOD_COLUMNS
src/art/layout.test.ts        (změna) invarianty cedulí; řádek `SHOP_ITEMS.length <= goods.length` pryč
src/art/shop.ts               (změna) shopDepartmentTab(), DEPARTMENT_BADGE
src/art/art.test.ts           (změna) kresba cedulí
src/scenes/shop/index.ts      (změna) cedule, vybrané oddělení, regál po odděleních, hlavička
src/scenes/shop/style.css     (změna) .shop-department, .shop-good[hidden]
public/audio/voice/cook/      (nové)  shop.department.{fruit,customer,decoration,product}.mp3
public/audio/voice/index.json (změna) přibydou 4 záznamy, žádný se nemění
docs/navrh-hry.md             (už změněno tímto plánem) kap. 7 body 3b a 3c
```

**Knihovny:** žádné nové. Runtime závislosti zůstávají na nule.

**Kroky**

1. **Data.** Do `src/data/shop.ts` přidat `SHOP_DEPARTMENTS` (Kontrakt). Soubor zůstává bez
   hodnotových importů, protože ho čte i Node v generátoru.
2. **Manifest.** V `src/data/lines.cs.ts` přidat `SHOP_DEPARTMENT_TEXTS`
   (`Record<ShopItemKind, string>`), exportovanou `shopDepartmentLine(kind)` a smyčku
   `for (const kind of SHOP_DEPARTMENTS) add(shopDepartmentLine(kind), SHOP_DEPARTMENT_TEXTS[kind]);`
   hned za smyčku `SHOP_HELLO`. `SHOP_DEPARTMENTS` a `type ShopItemKind` se importují ze
   `./shop.ts` vedle `SHOP_ITEMS`. Manifest jde z 500 na **504**. V komentáři u testu počtu
   doplnit „+4 v STEP-32 (oddělení obchůdku)“.
3. **Logika.** V `src/game/shop.ts` přidat `ShopDepartment`, `shopDepartments()`
   a `openingDepartment()`. `shopDepartments()` se staví **z `shopOffer()`**, které zůstává
   jedinou cestou k `ShopEntry`.
4. **Řeč.** V `src/game/speech.ts` přidat `shopDepartmentSpeech(kind)` a v `shopPreload()`
   přidat `shopDepartmentLine(kind)` pro každé oddělení (komentář „six things, twelve sentences“
   opravit na skutečný stav).
5. **Geometrie.** V `src/art/layout.ts` přidat konstanty cedulí a pole `departments`
   v `ShopLayout` a `shopLayout()` (Kontrakt). Počet cedulí je `SHOP_DEPARTMENTS.length`,
   hodnotový import z `../data/shop`. Soubor nemá žádné importy, takže to smí, a počet tak má
   jediný zdroj. Řada se centruje stejně jako sloupce regálu:
   `centeredRow(0, width, SHOP_DEPARTMENTS.length, DEPARTMENT_TAB_WIDTH, DEPARTMENT_TAB_GAP)`,
   `y = DEPARTMENT_TAB_TOP`.
6. **Kresba.** V `src/art/shop.ts` přidat `shopDepartmentTab()` (Kontrakt). Obrázky se berou
   z modulů, které je kreslí jinde: jahoda `fruit('strawberry', h)`, medvídek
   `fitted(customerArt('bear'), …)`, rádio `fitted(radioSet(), …)` a dortík
   `fitted(productBase('cake'), …)`. Ikona oddělení jsou startovní věci, takže cedule nic
   neprozradí ani neukáže nekoupené.
7. **Scéna.** `src/scenes/shop/index.ts` upravit podle pseudokódu níž. Hlavní změna: buňky regálu
   už nejsou `SHOP_ITEMS.map`, ale pevných šest (`shopLayout(0).goods.length`). Plní se
   z vybraného oddělení a prázdné jsou `hidden`. Import `SHOP_ITEMS` ve scéně přestane být
   potřeba, takže se odstraní. Přibudou importy `SHOP_DEPARTMENTS`, `type ShopItemKind`,
   `shopDepartments`, `openingDepartment`, `shopDepartmentTab` a `shopDepartmentSpeech`.
8. **CSS.** `.shop-department` s `position: absolute; pointer-events: auto; cursor: pointer;`
   a `.shop-good[hidden] { display: none; }` (stejný vzor jako `.shop-card[hidden]`).
9. **Hlas.** Agent sám pustí `docker compose run --rm voice --dry-run`, který musí ukázat přesně
   4 nové (`shop.department.*`, 84 znaků) a 0 změněných. Samotné generování
   (`docker compose run --rm voice`) potřebuje klíč a internet, takže běží jen tam, kde klíč je.
   Výsledek jsou 4 klipy a 4 nové záznamy v `public/audio/voice/index.json` (nic se nepřepíše),
   připravené ke commitu. Commituje se na pokyn autora (`CLAUDE.md`).
10. `docker compose run --rm test`, `check`, `build` a ruční ověření.

**Klíčová rozhodnutí**

1. **Oddělení = druh zboží (`ShopItemKind`), žádné nové pole v katalogu.** Druh už každý řádek
   nese a rozhoduje, co řádek odemyká. Druhý údaj „kam to patří“ by byla druhá pravda o tomtéž.
   Pořadí cedulí je data (`SHOP_DEPARTMENTS`), ne pořadí prvního výskytu v katalogu.
2. **Cedule nahoře v řadě, ne sloupec vlevo.** Vlevo stojí dveře (y 412–692) a nad nimi se vejdou
   jen čtyři cedule po 88 px s mezerou 8 px, těsně pod hranou. Řada nad regálem (y 24–120, regál
   začíná na y 150) se nepotká s pilulkou vpravo nahoře (při 1024 cedule končí na x 776, pilulka
   začíná na x 848). Pět cedulí po 120 px by od pilulky mělo jen 4 px. Pátá cedule by proto
   znamenala užší cedule (např. 104 px: řada končí na x 804), a to je práce pro krok, který pátý
   druh zboží přinese. Test na 8 px to pohlídá.
3. **Hvězdička = „tady si můžeš koupit“** (`state === 'affordable'`), ne „tady je něco
   nekoupeného“. Hvězdička pak má jediný význam, stejný jako plné hvězdičky v ceně. Nekoupené věci,
   na které dcera nemá, jsou pořád vidět v regálu oddělení s prázdnými hvězdičkami.
   Alternativa (hvězdička u všeho nekoupeného) je otázka 2 pro autora.
4. **Otevírací oddělení** je první v pořadí `SHOP_DEPARTMENTS` s něčím, na co dcera má. Když žádné
   není, první s něčím nekoupeným. Když je všechno koupené, `SHOP_DEPARTMENTS[0]`. Dcera tak po
   vstupu vidí rovnou to, co si může koupit. Neukládá se nic (rozsah).
5. **Při vstupu jen pozdrav.** Věta oddělení zazní až po klepnutí na ceduli. Pozdrav a hned za ním
   „Tady je ovoce.“ by byly dvě věty, než dcera cokoli udělá.
6. **Klepnutí na už vybranou ceduli zopakuje větu** a regál nepřekreslí. Dítě klepne znovu,
   protože si není jisté, kde je, a odpověď „nic“ by ho zmátla. Klepnutí na ceduli během pozdravu
   pozdrav utne (`voice.say` utíná běžící větu), jako všude ve hře: klepnutí vyhrává.
7. **Limit šesti věcí platí na oddělení.** Test v `game/shop.test.ts` drží každé oddělení
   ≤ `shopLayout(1024).goods.length` a nahrazuje dnešní test „celý katalog ≤ 6“ (STEP-18).
   Stejný limit pro celý katalog má dnes i `art/layout.test.ts` (řádek
   `expect(SHOP_ITEMS.length).toBeLessThanOrEqual(goods.length)`). Ten se smaže, aby pravidlo
   mělo jediný test. Jinak by STEP-33 se čtyřmi zvířátky narazil hned. Stejně se mění
   „nejlevnější první“: řazení podle ceny platí uvnitř oddělení.
8. **Ceny zůstávají ≤ 5 ★** a test „1–5 hvězdiček“ se nemění. Ceny nad pět jsou otázka 3.

**Pseudokód scény (jen změněné části)**

```ts
const SHELF_SIZE = shopLayout(0).goods.length;          // 6
const goodEls = Array.from({ length: SHELF_SIZE }, () => { /* jako dnes: cell, art, price */ });
const tabEls = SHOP_DEPARTMENTS.map(() => layer('shop-department'));
el.append(backdrop, ...boardEls, ...tabEls, ...goodEls.map(g => g.cell), doorEl, starsEl, cardEl);

let department: ShopItemKind = openingDepartment(ctx.session.save.stars);

function currentEntries(): readonly ShopEntry[] {
  return shopDepartments(ctx.session.save.stars)
    .find((d) => d.kind === department)?.entries ?? [];
}

function drawShelf(): void {
  const entries = currentEntries();
  for (const [index, good] of goodEls.entries()) {
    const entry = entries[index];
    const cell = layout.goods[index];
    good.cell.hidden = !entry || !cell;
    if (!entry || !cell) continue;
    /* place + art + price přesně jako dnes */
  }
}

function drawTabs(): void {
  const departments = shopDepartments(ctx.session.save.stars);
  for (const [index, tabEl] of tabEls.entries()) {
    const rect = layout.departments[index];
    const dept = departments[index];
    if (!rect || !dept) continue;
    place(tabEl, rect);
    tabEl.innerHTML = shopDepartmentTab(dept.kind, rect, {
      selected: dept.kind === department,
      affordable: dept.hasAffordable,
    });
  }
}

function tapTab(index: number): void {
  if (asking !== null) return;
  const kind = SHOP_DEPARTMENTS[index];
  if (!kind) return;
  ctx.voice.say(shopDepartmentSpeech(kind));
  if (kind === department) return;                      // rozhodnutí 6
  department = kind;
  drawTabs();
  drawShelf();
  for (const good of goodEls) if (!good.cell.hidden)
    motion.animate(good.cell, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
}

function tapGood(index: number): void {
  if (asking !== null) return;
  const item = currentEntries()[index]?.item;           // dřív SHOP_ITEMS[index]
  if (!item) return;
  /* zbytek beze změny */
}

// draw(width): navíc drawTabs() před drawShelf().
// buy(): po úspěšném nákupu drawShelf(); drawTabs(); drawStars({ pop: true }).
// for (const [i, t] of tabEls.entries()) tap(t, () => tapTab(i));
```

## Kontrakt

```ts
// src/data/shop.ts
/** The shelf is split by kind (STEP-32); this is the order of the signs, left to right. */
export const SHOP_DEPARTMENTS: readonly ShopItemKind[] = ['fruit', 'customer', 'decoration', 'product'];

// src/data/lines.cs.ts
export function shopDepartmentLine(kind: string): string; // `shop.department.${kind}`

// src/game/shop.ts
export interface ShopDepartment {
  readonly kind: ShopItemKind;
  /** The rows of this kind, in the order of the catalogue (a subsequence of shopOffer()). */
  readonly entries: readonly ShopEntry[];
  /** At least one entry is 'affordable' – the sign gets a star. */
  readonly hasAffordable: boolean;
}
/** One department per SHOP_DEPARTMENTS item, in that order; together they hold every row once. */
export function shopDepartments(stars: StarsState): readonly ShopDepartment[];
/** Rozhodnutí 4: first with something affordable, else first with something not owned, else SHOP_DEPARTMENTS[0]. */
export function openingDepartment(stars: StarsState): ShopItemKind;

// src/game/speech.ts
export function shopDepartmentSpeech(kind: ShopItemKind): readonly string[]; // [shopDepartmentLine(kind)]

// src/art/layout.ts
export const DEPARTMENT_TAB_WIDTH = 120;
export const DEPARTMENT_TAB_HEIGHT = 96;  // ≥ 88 (rule 3)
export const DEPARTMENT_TAB_GAP = 16;
export const DEPARTMENT_TAB_TOP = 24;
export interface ShopLayout {
  /* …beze změny… */
  /** The signs over the shelf, one per SHOP_DEPARTMENTS item, left to right; each one is the target. */
  readonly departments: readonly Rect[];
}

// src/art/shop.ts
/** The star in the corner of a sign: something here can be bought right now. */
export const DEPARTMENT_BADGE = 32;
export function shopDepartmentTab(
  kind: ShopItemKind,
  rect: Rect,
  options: { readonly selected: boolean; readonly affordable: boolean },
): string;
```

**Hlášky** (texty schvaluje autor, otázka 4):

| id | text |
|---|---|
| `shop.department.fruit` | Tady je ovoce. |
| `shop.department.customer` | Tady jsou zvířátka. |
| `shop.department.decoration` | Tady jsou hračky do kuchyně. |
| `shop.department.product` | Tady jsou nové dobroty. |

**Kresba cedule** (`shopDepartmentTab`): `svg` `viewBox="0 0 120 96"`, `width/height` z `rect`.
Prvky jdou v tomto pořadí: deska, obrázek, hvězdička.
- Deska je **první prvek** uvnitř `svg`: `<rect x="4" y="4" width="112" height="88" rx="18">`
  s obrysem `stroke(4)`. Vybraná má výplň `PALETTE.mintLight`, ostatní `PALETTE.woodLight`.
- Obrázek: `box = { x: 0, y: 0, width: 88, height: 64 }`, celý obalený
  `<g transform="translate(16 16)">`. U nevybrané cedule navíc vnější `<g opacity="0.6">` kolem
  obrázku (jediná taková skupina v kresbě cedule).
- Hvězdička: jen při `affordable`, `<path d="${STAR_PATH}" fill="${PALETTE.star}" ${stroke(4)}>`
  ve skupině `translate(84 0) scale(0.8)` (40 × 0,8 = `DEPARTMENT_BADGE`). Vejde se do 120 × 96.
- Obrázek podle druhu: `fruit` → `fruit('strawberry', 64)`, vystředěná v boxu přes
  `<g transform="translate(${(88 - fruitWidth(64)) / 2} 0)">` (`fruitWidth` už
  exportuje `art/fruit.ts`). Ostatní jdou přes `fitted()`, který středí sám: `customer` →
  `fitted(customerArt('bear'), { width: CUSTOMER_WIDTH, height: CUSTOMER_HEIGHT }, box)`;
  `decoration` → `fitted(radioSet(), { width: RADIO_WIDTH, height: RADIO_HEIGHT }, box)`;
  `product` → `fitted(productBase('cake'), { width: PRODUCT_WIDTH, height: PRODUCT_HEIGHT }, box)`.
  Volba je `switch` nad `kind` bez `default`, takže nový druh bez obrázku neprojde kompilací.

**Příklad**

- Dnešní katalog → `shopDepartments(s).map(d => [d.kind, d.entries.map(e => e.item.id)])` =
  `[['fruit', ['fruit.raspberry']], ['customer', ['customer.frog']],
  ['decoration', ['decor.cat', 'decor.radio']], ['product', ['product.icecream', 'product.pancakes']]]`.
- `earned: 0`, nic nekoupeno: žádné `hasAffordable`, `openingDepartment` = `'fruit'` (první
  s nekoupeným).
- `earned: 4`, nic nekoupeno (zůstatek 4): `fruit.hasAffordable = true` (maliny za 3), ostatní
  `false`, `openingDepartment` = `'fruit'`.
- `earned: 8`, koupené maliny za 3 (zůstatek 5): ovoce nemá nic nekoupeného, `customer`,
  `decoration` a `product` mají `hasAffordable = true`, `openingDepartment` = `'customer'`.
- Všech šest věcí koupených: všude `hasAffordable = false`, `openingDepartment` = `'fruit'`.
- Geometrie při 1024: `departments` x = 248, 384, 520, 656; y = 24; 120 × 96. Při 1366:
  x = 419, 555, 691, 827.
- Druh bez zboží (dnes nenastává): `shopDepartments` pro něj vrátí `entries: []`,
  `hasAffordable: false` a `openingDepartment` ho přeskočí.

## Akceptační kritéria

- KDYŽ se otevře obchůdek, PAK nad regálem visí čtyři cedule (jahoda, medvídek, rádio, dortík)
  v tomto pořadí a regál ukazuje jen věci oddělení z `openingDepartment()`.
- KDYŽ dítě klepne na nevybranou ceduli, PAK vypravěč řekne větu oddělení, cedule se označí jako
  vybraná a regál ukáže věci toho oddělení v katalogovém pořadí, ve stejných buňkách jako dnes
  (0–2 horní řada, 3–5 spodní).
- KDYŽ dítě klepne na už vybranou ceduli, PAK vypravěč větu zopakuje a regál se nezmění.
- KDYŽ má oddělení méně než šest věcí, PAK zbylé buňky nejsou vidět a nereagují na klepnutí
  (prkna regálu zůstávají).
- KDYŽ je v oddělení věc ve stavu `affordable`, PAK má jeho cedule hvězdičku, a jinak ji nemá.
- KDYŽ dítě koupí věc, PAK se hned přepočítají hvězdičky na všech cedulích (koupí poslední
  dostupné věci v oddělení hvězdička zmizí) a oddělení zůstane vybrané.
- KDYŽ je otevřená karta s otázkou, PAK klepnutí na ceduli nic nepřepne (karta je modální vrstva).
- KDYŽ dítě klepne na věc v libovolném oddělení, PAK se chová přesně jako dnes: koupená = „…je
  tvoje!“, drahá = zachrastí + „Chybí ti N…“, dostupná = karta s otázkou.
- KDYŽ se změní šířka okna, PAK cedule i regál zůstanou na místě podle `shopLayout()` a vybrané
  oddělení se nezmění.
- KDYŽ se dítě vrátí do kuchyně a znovu přijde do obchůdku, PAK se oddělení vybere znovu podle
  `openingDepartment()` (nic se neukládá, save se nemění).
- KDYŽ má oddělení v katalogu víc věcí, než má regál míst, PAK padne test (ne obrazovka).
- KDYŽ agent po vygenerování pustí `docker compose run --rm voice --dry-run`, PAK výstup hlásí
  `0 new · 0 changed` a manifest má 504 řádků (test v `lines.cs.test.ts`).

## Testy

- `src/game/shop.test.ts`
  - `SHOP_DEPARTMENTS` obsahuje každý `ShopItemKind` z katalogu právě jednou a každé oddělení
    prodává aspoň jednu věc.
  - **Převedené:** „offers the cheapest things first“ platí pro každé oddělení zvlášť. „keeps
    the catalogue inside the shelf“ hlídá každé oddělení ≤ `shopLayout(1024).goods.length`.
  - `shopDepartments`: pořadí = `SHOP_DEPARTMENTS`; sjednocení `entries` = `shopOffer()`, žádná
    věc chybí ani není dvakrát; `entries` jsou v katalogovém pořadí; `hasAffordable` podle všech
    čtyř příkladů z Kontraktu; neznámý klíč v `purchases` nic nerozbije.
  - `openingDepartment`: všechny čtyři příklady z Kontraktu.
  - Druh bez zboží v dnešním katalogu nenastane, protože ho vylučuje test dat výš („každé
    oddělení prodává aspoň jednu věc“). Chování z Kontraktu (`entries: []`, přeskočení
    v `openingDepartment`) vyplývá z filtru nad `shopOffer()` a samostatný test nepotřebuje.
- `src/data/lines.cs.test.ts`: počet 504; pro každé oddělení `hasLine(shopDepartmentLine(kind))`;
  `shopDepartmentLine('fruit') === 'shop.department.fruit'`; text `shop.department.customer`
  = „Tady jsou zvířátka.“.
- `src/game/speech.test.ts`: `shopDepartmentSpeech` vrací známé id pro každé oddělení;
  `shopPreload()` obsahuje všechna čtyři.
- `src/art/layout.test.ts` (pro `WIDTHS`): `departments` mají délku `SHOP_DEPARTMENTS.length`.
  Cedule jsou uvnitř jeviště, ≥ 88 v obou rozměrech, na stejném `y` a zleva doprava. Mezi sebou
  i od každé buňky regálu, prkna, dveří a pilulky mají ≥ 8 px (`separation`). Střed řady cedulí
  = střed řady buněk ±1 px. Při 1024 platí `x` z Kontraktu. Řádek
  `expect(SHOP_ITEMS.length).toBeLessThanOrEqual(goods.length)` v testu „keeps six places“
  se smaže (rozhodnutí 7).
- `src/art/art.test.ts`: pro každý druh × `selected` × `affordable` kresba začíná `<svg`, má
  vyvážené tagy a rozměry `rect`. Hvězdička: počet výskytů `STAR_PATH` je o 1 vyšší při
  `affordable` než bez něj (obrázky samy hvězdu nekreslí, ale test na tom nestojí). Deska: `fill`
  **prvního** `<rect` v kresbě je `PALETTE.mintLight` právě při `selected`, jinak
  `PALETTE.woodLight`. Ztlumení: počet `<g opacity="0.6">` je 1 u nevybrané a 0 u vybrané.
- Scéna nemá automatické testy (v projektu je má jen `kitchen/pacing.test.ts`). Chování scény
  (přepínání, skryté buňky, karta blokuje cedule, resize drží oddělení) se ověřuje ručně. Co jde
  vyjádřit jako čistá logika, je v `game/shop.test.ts`.
- Spuštění: `docker compose run --rm test`, `docker compose run --rm check`,
  `docker compose run --rm build`.

## Ruční ověření

Dev server `docker compose --profile dev up`, `http://localhost:5173/mlsna-abeceda/`, Chrome
DevTools iPad landscape (1180 × 820) s dotykem. Hvězdičky si připravit v konzoli přes save
(jako u STEP-16).

- [ ] Vstup s 0 ★ a ničím koupeným: čtyři cedule bez hvězdičky, vybrané ovoce, v regálu jen maliny,
  ostatních pět buněk prázdných, prkna na místě.
- [ ] Klepnout postupně na všechny cedule: zazní každá ze 4 vět, regál se přepne (zvířátka: žabka;
  hračky: kočička, rádio; dobroty: zmrzlinka, palačinky) a vybraná cedule je mátová.
- [ ] Klepnout dvakrát na tutéž ceduli: věta zazní znovu, nic neblikne.
- [ ] Se zůstatkem 5 a koupenými malinami: hvězdičky na zvířátkách, hračkách a dobrotách,
  otevře se oddělení zvířátek. Koupit žabku: hvězdička na zvířátkách zmizí (zůstatek 0), ostatní
  také, oddělení zůstane.
- [ ] Při otevřené kartě klepnout na ceduli: nic se nepřepne.
- [ ] Dveře do kuchyně a zpět: kuchyně beze změny, oddělení se vybere znovu podle pravidla.
- [ ] Totéž na velikosti mobilu na šířku (844 × 390): cedule čitelné, nic se nepřekrývá s pilulkou.
- [ ] Poslech 4 nových klipů (hlasitost stejná jako ostatní hlášky).

## DoD

- [ ] Všechna akceptační kritéria splněna
- [ ] Testy, `check` a build zelené
- [ ] 4 nové klipy vygenerované a připravené ke commitu, `public/audio/voice/index.json` jen přibyl
- [ ] Ruční ověření projito (nebo výslovně uvedeno, co ne)
- [ ] Výsledek implementace vyplněn, `docs/plan.md` aktualizován

## Otázky pro autora

1. **Oddělení podle druhu (doporučeno), nebo jeden delší regál se šipkou „další police“?**
   Šipka je menší zásah, ale věci v ní nemají místo podle významu. U třetí várky zboží by
   dítě listovalo naslepo.
2. **Hvězdička na ceduli: jen když si tam může něco koupit (doporučeno), nebo u všeho
   nekoupeného?**
3. **Ceny nadále nejvýš 5 ★ (doporučeno pro tenhle krok)?** Ceny 6–10 by procvičily počítání
   do deseti, ale znamenají 5 nových vět „Chybí ti šest…“ a cenu ve dvou řadách hvězdiček.
   Byl by to vlastní krok.
4. **Texty vět oddělení** (tabulka v Kontraktu).

## Schválení

Autor schválil 1. 12. 2026 (nástěnka, bod 2: „1a 2a 3a 4a“):
1. **1a:** čtyři oddělení s cedulemi.
2. **2a:** hvězdička na ceduli svítí jen tam, kde si dcera může hned něco koupit.
3. **3a:** ceny zatím nejvýš 5 ★.
4. **4a:** zboží a hlášky schválené tak, jak jsou navržené.

## Revize plánu

Nezávislá revize (Sonnet, 1. 12. 2026) dala verdikt **fix-then-ready**: 0 critical, 9 warning
a 6 suggestion. Opraveno:
- Cesta k `public/audio/voice/index.json`.
- Vystředění jahody na ceduli a definice boxu obrázku.
- Robustní testy kresby (první `<rect`, počet `<g opacity>`).
- Smazání duplicitního limitu v `layout.test.ts`.
- Zastaralé komentáře.
- Nepravdivé tvrzení o páté ceduli (měla by 4 px od pilulky).
- Commit jen na pokyn autora.
- Tolerance ±1 px u středu řady.
- Kritérium pro dry-run.
- Počet cedulí z `SHOP_DEPARTMENTS.length` místo druhé konstanty.
- Úklid importů ve scéně.
- Poznámka, že scéna se testuje jen ručně.
- Poznámka k utnutí pozdravu.

Neprovedeno: návrh aktualizovat při implementaci `RESUME.md` a stav v `CLAUDE.md`. Na
`RESUME.md` leží v hlavním checkoutu necommitnutá změna autora, takže zápis tam nechám na
autorovi. Stav kroku drží `docs/plan.md`.

## Výsledek implementace

Čtyři oddělení (`SHOP_DEPARTMENTS`), `shopDepartments()`, `openingDepartment()`, `shopDepartmentSpeech()`, čtyři cedule (`shopDepartmentTab()`, `layout.departments`), scéna obchůdku přepíná oddělení, skrývá prázdné buňky a po nákupu přepočítá hvězdičky. 4 nové věty (84 znaků) v manifestu, `voice --dry-run`: 4 new · 0 changed.

**Odchylky:** žádné proti Kontraktu. Testy „nejlevnější první“ a „katalog ≤ 6“ převedeny na oddělení.

**Ověření:** `check` (tsc + prettier) a `build` zelené; `test` zelený až na jediný test „has a clip and an up-to-date index entry“, který padá, dokud nejsou vygenerované hlasy (viz níž). Snímky headless Chromem (390 × 844, 844 × 390, 1440 × 900) ve scratchpadu ředitele `mlsna-shots/`. Zvuk a ruční klepání na tabletu nebyly ověřeny.

**Neprovedeno:** generování hlasů a efektů. Na Mini chybí klíč ElevenLabs (`~/.config/mlsna-abeceda/` neexistuje), takže `voice` skončil na „ELEVENLABS_API_KEY is missing“. `voice --dry-run` a `sfx --dry-run` jsou připravené (viz hlášení). Po doplnění klíče stačí `docker compose run --rm voice` a `docker compose run --rm sfx`.

