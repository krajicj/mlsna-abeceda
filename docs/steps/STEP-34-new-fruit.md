# STEP-34 · Nové ovoce: hrušky a mandarinky

Status: done
Milník: M3 · Po: [STEP-32](./STEP-32-shop-departments.md) · Plán: [plan.md](../plan.md) · Návrh: [navrh-hry.md](../navrh-hry.md) kap. 5.6 a kap. 7 (bod 3c)

## Shrnutí

Dcera počítá jahody, borůvky, třešně a (koupené) maliny. Tenhle krok přidá do oddělení ovoce
**hrušky a mandarinky za 3 ★ každé**. Obě slova jsou **ženského rodu**, takže se počítací věty
skládají z jediné ženské řady číslovek („dvě hrušky“, „pět mandarinek“). Nové ovoce se po koupi
objeví v misce, při počítání a v objednávkách. Kresba je nová, věty se generují z tabulky
tvarů (jedna řádka na ovoce). Schválil autor 1. 12. 2026 („4a“). Náhradníci z návrhu (švestky,
meruňky) se nepoužijí.

## Rozsah

**V rozsahu**

- Data: `FruitKind` + `FRUITS` (`src/data/curriculum.ts`), 2 řádky katalogu (`src/data/shop.ts`).
- Kresba: `pear` a `mandarin` v `src/art/fruit.ts`, barvy v `PALETTE`.
- Hlas: tvary v `FRUIT_FORMS`, 60 počítacích vět (2 × 30) a 4 obchodní (`shop.ask.fruit.*`,
  `shop.bought.fruit.*`), dohromady 64 vět, 1 618 znaků.
- Testy: data, kresba, manifest, objednávky.
- Návrh: `docs/navrh-hry.md` kap. 5.6 (obchodní ovoce: hruška a mandarinka místo banánu a jablka, další jen ženského rodu).
- Generování 64 hlášek (`voice`), přírůstkově.

**Mimo rozsah**

- Nová mechanika počítání, větší miska (zůstávají 3 sloty), ovoce mužského nebo středního rodu.
- Ovoce na dortu nad rámec stávajícího (počítání na výrobek se nemění).
- Nové zvuky (ovoce nemá vlastní).

## Implementace

**Soubory**

```
src/data/curriculum.ts        (změna) FruitKind += 'pear'|'mandarin', FRUITS += 2, komentář
src/data/shop.ts              (změna) ShopItemId += 2, 2 řádky SHOP_ITEMS (kind 'fruit', price 3)
src/data/lines.cs.ts          (změna) FRUIT_FORMS += 2 řádky, SHOP_TEXTS += 2 řádky
src/data/lines.cs.test.ts     (změna) počet +64, texty nových vět
src/art/svg.ts                (změna) PALETTE += pear, pearDark, mandarin, mandarinLight
src/art/fruit.ts              (změna) tvary pear, mandarin, SHAPES, hlavička
src/art/art.test.ts           (změna) MODULES + rozměry nového ovoce
src/game/shop.test.ts         (změna) oddělení ovoce: maliny, hrušky, mandarinky
src/game/orders.test.ts       (změna) generátor smí nové ovoce, jen když je koupené
public/audio/voice/cook/      (nové)  64 klipů order.count.*, order.nextcount.*, count.enough.*, shop.*
public/audio/voice/index.json (změna) 64 nových záznamů
```

**Knihovny:** žádné nové.

**Kroky**

1. **Data.** `FruitKind` o `pear`, `mandarin`, `FRUITS` o obě (pořadí: strawberry, blueberry,
   cherry, raspberry, pear, mandarin). `STARTER_FRUITS` se **nemění**: nové ovoce generátor
   dostane až po koupi (`unlockedFruits()`).
2. **Barvy.** `pear` `#B7CF3E`, `pearDark` `#8FA82A`, `mandarin` `#F28C1E`, `mandarinLight`
   `#FFB95E` (ladí se při kresbě). Hrušku a mandarinku musí jít odlišit **tvarem i barvou** od
   jahody, třešně i maliny při velikosti kousku v misce (44 px): hruška je zelenožlutá
   a protáhlá do slzy, mandarinka oranžová a zploštělá s lístkem a puntíkem po stopce.
3. **Kresba.** Do `fruit.ts` dva řetězce `pear` a `mandarin` ve **stejném boxu** `0 -6 40 52`
   jako ostatní (miska, dort a animace letu ovoce se nepřepočítávají). Obrys `stroke(3)`
   až `stroke(4)` jako okolí. `SHAPES` je `Record<FruitKind, string>`, takže chybějící tvar se
   nepřeloží.
4. **Tvary vět.** `FRUIT_FORMS`: `pear: { one: 'jednu hrušku', few: 'hrušky', many: 'hrušek' }`,
   `mandarin: { one: 'jednu mandarinku', few: 'mandarinky', many: 'mandarinek' }`. Manifest
   automaticky přidá 30 vět na ovoce (smyčka `for (const fruit of FRUITS)`).
5. **Katalog.** `fruit.pear` (hrušky) a `fruit.mandarin` (mandarinky), `kind: 'fruit'`, cena 3,
   `unlocks: 'pear'`, `'mandarin'`, za maliny. Uvnitř oddělení ovoce jsou všechny za 3, tedy
   „nejlevnější první“ platí.
6. **Obchodní věty** v `SHOP_TEXTS` (Kontrakt). Manifest jde o 64 vět nahoru (pořadí staveb je STEP-33 → 34 → 35, takže 512 → **576**; testy drží absolutní číslo a komentář počtů se rozšíří o „+64 v STEP-34“).
7. **Hlas.** `voice --dry-run` musí ukázat přesně 64 nových vět a 0 změněných (1 618 znaků), pak
   `voice`.
8. `test`, `check`, `build` a ruční ověření.

**Klíčová rozhodnutí**

1. **Ženský rod je podmínka výběru, ne náhoda.** Počítací věty berou číslovky z jediné ženské
   řady (`NUMERALS`: „jednu, dvě, tři …“), proto hruška a mandarinka a ne jablko nebo banán, které
   by potřebovaly druhou řadu. Dokumentuje to návrh kap. 7 bod 3c.
2. **Tvary jsou tabulka, ne 60 ručních vět** (komentář u `FRUIT_FORMS`: jedna řádka znamená jedna
   šance na překlep ve skloňování, ne třicet).
3. **Nové ovoce se neodemyká samo.** `STARTER_FRUITS` zůstává tři, takže dokud dcera ovoce
   nekoupí, generátor ho nezadá (stejně jako maliny, STEP-15).
4. **Miska se nemění.** Kus ovoce se v misce kreslí stejným mechanismem pro každé `FruitKind`
   (`fruitGroup(kind, …)`), takže jsou potřeba jen tvary.

## Kontrakt

```ts
// src/data/curriculum.ts
export type FruitKind = 'strawberry' | 'blueberry' | 'cherry' | 'raspberry' | 'pear' | 'mandarin';
export const FRUITS: readonly FruitKind[]; // všech šest, v uvedeném pořadí
// STARTER_FRUITS beze změny: ['strawberry', 'blueberry', 'cherry']

// src/art/fruit.ts: fruit('pear', 88) a fruit('mandarin', 88) vrací <svg> s viewBox '0 -6 40 52'
```

Věty (příklady; zbytek vzniká ze smyčky): `order.count.1.pear` = „Prosím jednu hrušku.“,
`order.count.2.pear` = „Prosím dvě hrušky.“, `order.count.5.pear` = „Prosím pět hrušek.“,
`order.count.3.mandarin` = „Prosím tři mandarinky.“, `order.count.7.mandarin` = „Prosím sedm
mandarinek.“; `order.nextcount.4.mandarin` = „A ještě čtyři mandarinky.“;
`count.enough.10.pear` = „Už máme deset hrušek, to stačí!“.

Katalog:

| id | label | kind | price | unlocks |
|---|---|---|---|---|
| `fruit.pear` | hrušky | fruit | 3 | `pear` |
| `fruit.mandarin` | mandarinky | fruit | 3 | `mandarin` |

Hlášky obchodu (schválil autor, „4a“):

| id | text |
|---|---|
| `shop.ask.fruit.pear` | Chceš koupit hrušky za tři hvězdičky? |
| `shop.bought.fruit.pear` | Hrušky jsou tvoje! |
| `shop.ask.fruit.mandarin` | Chceš koupit mandarinky za tři hvězdičky? |
| `shop.bought.fruit.mandarin` | Mandarinky jsou tvoje! |

**Příklad:** `earned: 3`, nic nekoupeno → `fruit.pear` je `affordable`. Po koupi
`unlockedFruits(stars)` = `['strawberry','blueberry','cherry','pear']` a generátor může zadat
„Prosím dvě hrušky.“. Bez koupě `generateOrder` hrušku nikdy nevybere.

## Akceptační kritéria

- KDYŽ `earned: 0`, PAK je první oddělení ovoce, jeho položky jsou `fruit.raspberry`, `fruit.pear`, `fruit.mandarin` v tomto pořadí a `shopPriceStars` dává `{filled: 0, empty: 3}`; (ruční: v oddělení jsou maliny, hrušky a mandarinky (v tomto pořadí),
  každé s třemi prázdnými hvězdičkami, zbylé buňky prázdné).
- KDYŽ `earned: 2`, PAK jsou nové věci `short` s `missing` 1; `session.buy('fruit.pear')` vrátí `true`, zapíše `{ 'fruit.pear': 3 }`, druhá koupě `false`; slučování dvou savů s `fruit.pear` jako u malin; `generateOrder` s `fruits` z `unlockedFruits` po koupi někdy vrátí hrušku.
- KDYŽ dcera klepne na hrušky se 3 ★ a potvrdí ✓, PAK vypravěč řekne „Hrušky jsou tvoje!“
  a zůstatek klesne o 3. Totéž platí pro mandarinky.
- KDYŽ má hrušky koupené, PAK je generátor objednávek může zadat a vypravěč řekne počet ve správném
  tvaru (jednu hrušku, dvě hrušky, pět hrušek) a miska ukáže hrušky.
- KDYŽ hrušky koupené nemá, PAK je generátor nikdy nezadá.
- KDYŽ se ovoce počítá do misky, PAK jsou tapy, animace letu a počítání stejné jako u ostatního
  ovoce (kus ovoce se vejde do slotu 96 px a letí na dort bez přepočtů).
- KDYŽ se vedle sebe objeví hruška, jahoda, třešeň a malina, PAK je dítě rozliší tvarem
  i barvou (ruční kontrola, test jen na odlišné kresby).
- KDYŽ spustím `voice --dry-run` po vygenerování, PAK ukáže `0 new · 0 changed`.

## Testy

- `src/art/art.test.ts`: pro nové ovoce stejná tabulka rozměrů jako u ostatního (`viewBox`
  `0 -6 40 52`), `it.each(FRUITS)` „draws the %s in its own colour“ a „fills the bowl with the %s
  the order asks for“ už pokrývají obě nová zrna po rozšíření `FRUITS`; přidat: patnáct
  dvojic ze šesti druhů (pár se staví z `FRUITS`) mají navzájem **odlišné** kresby. Hlavní výplň nového tvaru je přesně `PALETTE.pear` nebo `PALETTE.mandarin` a tvar nepoužívá barvu jiného ovoce (stávající test mísy to vyžaduje). Tabulky `MODULES` a rozměrů dostanou po dvou řádcích.
- `src/data/lines.cs.test.ts`: 576 vět, příklady z Kontraktu, `it.each(FRUITS)` pro tři řady
  vět (stávající) se rozšíří samo.
- `src/game/orders.test.ts`: generátor s `fruits` obsahujícími `pear` může vrátit hrušku, bez
  ní ji nevrátí; `STARTER_FRUITS` hrušku ani mandarinku neobsahuje.
- `src/game/shop.test.ts`: oddělení ovoce je maliny, hrušky, mandarinky; stávající
  testy ceny a „odemkne existující věc“ (`FRUITS` obsahuje `unlocks`) platí i pro nové řádky.
- `src/game/session.test.ts`: po koupi `fruit.pear` je `unlockedFruits` obsahuje (rozšíří
  stávající test malin).
- Spuštění: `docker compose run --rm test`, `check`, `build`.

## Ruční ověření

Dev server `docker compose --profile dev up`, iPad na šířku, hvězdičky přes save.

- [ ] Oddělení ovoce: tři věci, kresby čitelné, ceny po třech hvězdičkách.
- [ ] Koupit hrušky a mandarinky. V kuchyni nechat zadat objednávku na každé ovoce (v konzoli
  vynutit): miska ukáže správné ovoce, hlas řekne správný tvar, počítání cinká.
- [ ] Číslo 1 („jednu hrušku“), 2 až 4 („hrušky“), 5 až 10 („hrušek“) u obou druhů.
- [ ] Odlišitelnost hrušky, mandarinky, jahody, třešně a maliny v misce v malé velikosti.
- [ ] Totéž v rozměru mobilu na šířku (844 × 390).
- [ ] Poslech vzorku vět (1, 2, 5, 10) obou ovocí a čtyř obchodních vět.

## DoD

- [ ] Všechna akceptační kritéria splněna
- [ ] Testy, `check` a build zelené
- [ ] 64 vět vygenerováno, index jen přibyl
- [ ] Ruční ověření projito (nebo výslovně uvedeno, co ne)
- [ ] Výsledek implementace vyplněn, `docs/plan.md` aktualizován

## Schválení

Autor 1. 12. 2026 (nástěnka, bod 2: „4a“ = zboží a hlášky tak, jak jsou navržené) a v chatu
doslova: „U te mlsne abeceny pak hned spust implementaci i bez schvaleni planu a i vygeneruj ty
hlasy. Dovoluji to“.

## Výsledek implementace

Hrušky a mandarinky (`FruitKind`, tvary v `fruit.ts`, `FRUIT_FORMS`), katalog za 3 ★, 64 vět (1 618 znaků).

**Úprava existujících testů STEP-32:** příklady scénářů v `shop.test.ts` počítaly s katalogem o šesti věcech a přepsaly se na tři ovoce koupená.

**Ověření:** `check` (tsc + prettier) a `build` zelené; `test` zelený až na jediný test „has a clip and an up-to-date index entry“, který padá, dokud nejsou vygenerované hlasy (viz níž). Snímky headless Chromem (390 × 844, 844 × 390, 1440 × 900) ve scratchpadu ředitele `mlsna-shots/`. Zvuk a ruční klepání na tabletu nebyly ověřeny.

**Neprovedeno:** generování hlasů a efektů. Na Mini chybí klíč ElevenLabs (`~/.config/mlsna-abeceda/` neexistuje), takže `voice` skončil na „ELEVENLABS_API_KEY is missing“. `voice --dry-run` a `sfx --dry-run` jsou připravené (viz hlášení). Po doplnění klíče stačí `docker compose run --rm voice` a `docker compose run --rm sfx`.

