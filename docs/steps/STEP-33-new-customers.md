# STEP-33 · Noví zákazníci z obchůdku: liška, ježek, sovička, prasátko

Status: done
Milník: M3 · Po: [STEP-32](./STEP-32-shop-departments.md) · Plán: [plan.md](../plan.md) · Návrh: [navrh-hry.md](../navrh-hry.md) kap. 6 a kap. 7 (bod 3c)

## Shrnutí

Dcera má v oddělení zvířátek jedinou věc, žabku. Tenhle krok do něj přidá **čtyři zvířátka za
5 ★**: lišku, ježka, sovičku a prasátko. Každé je nový zákazník (kresba 260 × 320 jako ostatní),
chodí k pultu jako žabka a má vlastní pozdrav a „mňam“ jako **zvuk, ne slovo** (vypravěč zůstává
jediný hlas, návrh kap. 6). Koupě používá stejnou kartu jako dosud, jen s novými větami „Chceš
pozvat lišku za pět hvězdiček?“. Oddělení zvířátek se zaplní na pět míst ze šesti. Schválil autor
1. 12. 2026 (nástěnka, bod 2: „4a“).

## Rozsah

**V rozsahu**

- Data: `CustomerId` + 4 řádky v `CUSTOMERS` (`src/data/customers.ts`), 4 řádky katalogu
  (`src/data/shop.ts`).
- Kresba: `fox()`, `hedgehog()`, `owl()`, `pig()` v `src/art/`, větev v `customerArt()`,
  barvy v `PALETTE`.
- Zvuk: 8 efektů v `src/data/sfx.ts` (`customer.<id>.hello`, `customer.<id>.yum`).
- Hlas: 8 vět do manifestu (`shop.ask.*`, `shop.bought.*`), 254 znaků.
- Testy: data, kresba, katalog, manifest, zvuky.
- Návrh: `docs/navrh-hry.md` kap. 6 „sova“ → „sovička“ a stav 3b/3c.
- Generování 8 hlášek (`voice`) a 8 efektů (`sfx`), přírůstkově.

**Mimo rozsah**

- Změna fronty zákazníků, pozdravu, „mňam“ nebo animace u pultu: nový zvíře jde stejnou cestou
  jako žabka (`unlockedCustomers()` → `createCustomerQueue()` v `session.buy()`).
- Nové oddělení nebo změna cedulí (STEP-32), ceny nad 5 ★.
- Mluvící zvířátka. Zvířátka mají jen zvuk (kap. 6).
- Vracející se zákazník s osobní hláškou, VIP (král, dráček).

## Implementace

**Soubory**

```
src/data/customers.ts         (změna) CustomerId += 'fox'|'hedgehog'|'owl'|'pig', 4 řádky CUSTOMERS
src/data/shop.ts              (změna) ShopItemId += 4, 4 řádky SHOP_ITEMS (kind 'customer', price 5)
src/data/lines.cs.ts          (změna) SHOP_TEXTS += 4 řádky (ask, bought)
src/data/lines.cs.test.ts     (změna) počet +8, texty nových vět
src/data/sfx.ts               (změna) 8 efektů
src/data/sfx.test.ts          (změna) počet +8
src/art/svg.ts                (změna) PALETTE += barvy zvířat
src/art/fox.ts, hedgehog.ts, owl.ts, pig.ts   (nové) kresba 260 × 320
src/art/customers.ts          (změna) větve switche
src/art/art.test.ts           (změna) MODULES + rozměry + odlišení kůží
src/game/customers.test.ts    (změna) STARTER_CUSTOMERS neobsahuje nová zvířátka
src/game/shop.test.ts         (změna) katalog, ceny, oddělení zvířátek ≤ 6
src/game/session.test.ts      (změna) koupě zvířátka ji přidá do fronty
public/audio/voice/cook/      (nové)  8 klipů shop.ask.customer.*, shop.bought.customer.*
public/audio/voice/index.json (změna) 8 nových záznamů
public/audio/sfx/             (nové)  customer.{fox,hedgehog,owl,pig}.{hello,yum}.mp3 + index.json
```

**Knihovny:** žádné nové.

**Kroky**

1. **Data.** Rozšířit `CustomerId` o `fox`, `hedgehog`, `owl`, `pig`. Do `CUSTOMERS` přidat řádky
   (`label`: liška, ježek, sovička, prasátko; `mouth` jako zlomek 260 × 320, ladí se podle
   kresby). `STARTER_CUSTOMERS` se nemění. Soubor zůstává bez importů.
2. **Barvy.** `PALETTE`: liška `furFox` `#E8672A` + `furFoxDark` `#B84A18` + `furFoxLight` `#FFF1E0` (břicho a špička
   ocasu), ježek `hedgehogSpikes` `#5E4632` + `hedgehogFace` `#EBCB9E`, sovička `owl` `#A98467`
   + `owlDark` `#7D5F47` + `owlLight` `#E8D9C0`, prasátko `pig` `#F6A5B8` + `pigDark` `#E27C95` + `pigLight` `#FBD3DD`. Hodnoty jsou závazné, ladí se jen když test nebo kontrola v malé velikosti ukáže záměnu. Stávající
   klíče (`white`, `blush`, `brass`) se znovu používají, nový klíč jen pro novou barvu. Pravidlo: každé zvířátko má **vlastní dominantní barvu** (tabulka `bear: fur`, `rabbit: furRabbit`, `cat: furCat`, `frog: frog`, `fox: furFox`, `hedgehog: hedgehogSpikes`, `owl: owl`, `pig: pig`), které žádný jiný
   zákazník nepoužije (test kůží to hlídá, viz Testy).
3. **Kresba.** Čtyři moduly postavené přesně jako `frog.ts`: box 260 × 320, tělo ořezané na
   `y = 300` (čára pultu), nohy pod ořezem, exportované `*_WIDTH`/`*_HEIGHT` a každá s vlastním
   `<clipPath id>` (jedinečné id). Poznávací znak: liška špičaté uši a bílá špička ocasu, ježek
   hřbet z bodlin, sovička velké oči a ouška, prasátko rypáček a stočený ocásek. Clip ids jsou `fox-above-counter`, `hedgehog-above-counter`, `owl-above-counter`, `pig-above-counter`. Sovička má místo nohou drápky pod čárou pultu. `mouth.y` vychází z kresby (liška 0,55, ježek 0,55, sovička 0,50, prasátko 0,60; `x` 0,5) a každý modul to komentuje jako `frog.ts`. Vždy obrys
   `#3B2A1A` 4 px, plochá výplň, žádné emoji (pravidlo 8).
4. **`customerArt()`** dostane čtyři větve. `switch` je vyčerpávající bez `default`, takže zvíře
   bez kresby neprojde kompilací.
5. **Zvuk.** 8 řádků v `SFX` podle vzoru `customer.frog.*` (anglické prompty, 0,8–1,0 s):
   liška vyštěknutí a spokojené zakňučení, ježek zafuněl a spokojené brumlání, sovička „hú“
   a spokojené houkání, prasátko zachrochtání a spokojené chrochtání. Žádná slova (kap. 6).
   Prompty (`durationSeconds` 0,8–1,0, každý končí „no words, clean“): `short sharp cartoon fox yip, single bark`, `happy cartoon fox contented whimper`, `short cartoon hedgehog snuffle, snort`, `happy cartoon hedgehog contented grumble`, `soft cartoon owl hoot, single`, `happy cartoon owl soft contented hoot`, `short cartoon piglet oink`, `happy cartoon piglet contented grunting`. Přehrání zařizuje `customerHelloSfx(id)` a `customerYumSfx(id)`, nic dalšího se nepíše.
6. **Katalog.** Čtyři řádky `kind: 'customer', price: 5, unlocks: <id>` za žabku, v pořadí liška,
   ježek, sovička, prasátko. `ShopItemId` dostane `customer.fox`, `customer.hedgehog`,
   `customer.owl`, `customer.pig`. Pořadí uvnitř oddělení je „nejlevnější první“, všechna
   zvířátka stojí 5, takže zůstává katalogové.
7. **Věty.** `SHOP_TEXTS` je `Record<ShopItemId, …>`, takže bez vět se nic nepřeloží. Texty jsou
   v Kontraktu. Manifest jde z 504 na **512** (při stavbě po STEP-32; testy hlídají absolutní čísla 512 a 28 efektů, komentáře počtů se rozšíří o „+8 v STEP-33“ a „+8 v STEP-33“).
8. **Hlas a zvuk.** `docker compose run --rm voice --dry-run` musí ukázat přesně 8 nových vět
   (254 znaků) a 0 změněných, `docker compose run --rm sfx --dry-run` přesně 8 nových efektů.
   Pak `voice` a `sfx` (potřebují klíč a internet).
9. `docker compose run --rm test`, `check`, `build` a ruční ověření.

**Klíčová rozhodnutí**

1. **Nic nového v mechanice.** Fronta, pozdrav, jídlo i letící dobrota už s `CustomerId` pracují
   obecně (žabka je první doklad). Krok je tedy čistě obsah a každá změna mimo data, kresbu,
   zvuk a věty by byla znamením, že se někde skrývá druhá cesta.
2. **Zvířátka mlčí.** Rozhodnutí autora z kap. 6: jediný hlas je vypravěč, dítě vždy ví, kdo
   mluví. Zvíře má `hello` a `yum` jako zvuk.
3. **Žádný test na pořadí ve frontě.** Pytlík (`createCustomerQueue`) dává každému dostupnému
   zvířeti rovný podíl, takže osm zvířat (tři startovní + žabka + čtyři nová) nepotřebuje
   novou logiku. Test fronty už počítá s libovolnou množinou.

## Kontrakt

```ts
// src/data/customers.ts
export type CustomerId = 'bear' | 'rabbit' | 'cat' | 'frog' | 'fox' | 'hedgehog' | 'owl' | 'pig';
// CUSTOMERS.fox = { id: 'fox', label: 'liška', mouth: { x: 0.5, y: … } }, dále hedgehog 'ježek',
// owl 'sovička', pig 'prasátko'. mouth.x i mouth.y jsou v intervalu (0, 1).

// src/art/<animal>.ts
export const FOX_WIDTH = 260; export const FOX_HEIGHT = 320; export function fox(): string;
// stejně hedgehog(), owl(), pig() s HEDGEHOG_*, OWL_*, PIG_*
```

Katalog (řádky `SHOP_ITEMS` za žabkou):

| id | label | kind | price | unlocks |
|---|---|---|---|---|
| `customer.fox` | liška | customer | 5 | `fox` |
| `customer.hedgehog` | ježek | customer | 5 | `hedgehog` |
| `customer.owl` | sovička | customer | 5 | `owl` |
| `customer.pig` | prasátko | customer | 5 | `pig` |

Hlášky (schválil autor, „4a“):

| id | text |
|---|---|
| `shop.ask.customer.fox` | Chceš pozvat lišku za pět hvězdiček? |
| `shop.bought.customer.fox` | Liška přijde na návštěvu! |
| `shop.ask.customer.hedgehog` | Chceš pozvat ježka za pět hvězdiček? |
| `shop.bought.customer.hedgehog` | Ježek přijde na návštěvu! |
| `shop.ask.customer.owl` | Chceš pozvat sovičku za pět hvězdiček? |
| `shop.bought.customer.owl` | Sovička přijde na návštěvu! |
| `shop.ask.customer.pig` | Chceš pozvat prasátko za pět hvězdiček? |
| `shop.bought.customer.pig` | Prasátko přijde na návštěvu! |

Zvuky (anglické prompty, 8 řádků): `customer.fox.hello`, `customer.fox.yum`,
`customer.hedgehog.hello`, `customer.hedgehog.yum`, `customer.owl.hello`, `customer.owl.yum`,
`customer.pig.hello`, `customer.pig.yum`.

**Příklad:** `earned: 5`, nic nekoupeno → `shopEntryOf(stars, 'customer.fox')` = `affordable`;
`session.buy('customer.fox')` je `true`, `unlockedCustomers(save.stars)` obsahuje `'fox'` a zůstatek
je 0. Dvakrát totéž vrátí podruhé `false` a nic nezapíše.

## Akceptační kritéria

- KDYŽ se otevře oddělení zvířátek, PAK je v něm žabka a čtyři nová zvířátka v pořadí liška,
  ježek, sovička, prasátko, každé s cenou 5 prázdných hvězdiček, a šestá buňka je prázdná.
- KDYŽ má dcera 5 ★ a klepne na lišku, PAK vypravěč řekne „Chceš pozvat lišku za pět
  hvězdiček?“ a otevře se karta s ✓ a ✗ (stejné chování jako u žabky).
- KDYŽ potvrdí ✓, PAK se zapíše nákup `customer.fox: 5`, vypravěč řekne „Liška přijde na
  návštěvu!“ a zůstatek klesne o 5. Totéž platí pro ježka, sovičku a prasátko.
- KDYŽ má méně než 5 ★, PAK zvíře zachrastí a vypravěč řekne, kolik chybí.
- KDYŽ koupí zvíře a vrátí se do kuchyně, PAK může zvíře přijít k pultu (je ve frontě po `buy()`,
  ne až po načtení hry), ozve se jeho pozdrav, po snědení jeho „mňam“, a kresba stojí v rámečku
  zákazníka jako ostatní (260 × 320, ořez na čáře pultu).
- KDYŽ zvíře není koupené, PAK nikdy nepřijde (STARTER_CUSTOMERS se nemění).
- KDYŽ se pustí hra bez nákupu, PAK se nic nezměnilo oproti STEP-32 (3 startovní zvířata).
- KDYŽ `shopDepartments(stars(0))`, PAK oddělení `customer` má 5 položek v pořadí frog, fox, hedgehog, owl, pig.
- KDYŽ `shopEntryOf(stars(4), 'customer.fox')`, PAK je `short` s `missing` 1; koupě už koupeného vrátí `false` a nic nezapíše; starý save bez nových zvířat se načte a žádné z nich není odemčené.
- KDYŽ `isCustomerId('fox')`, PAK `true`; `isCustomerId('toString')` je `false`; `mouth.y * 320` leží mezi 100 a 200.
- KDYŽ spustím `voice --dry-run` a `sfx --dry-run` po vygenerování, PAK ukážou `0 new · 0 changed`.

## Testy

- `src/data/customers.ts` / `src/game/customers.test.ts`: každé nové zvíře má `label` a `mouth`
  uvnitř boxu; `isCustomerId` je zná; `STARTER_CUSTOMERS` neobsahuje žádné z nich.
- `src/art/art.test.ts`: čtyři nové kresby mají `viewBox` `0 0 260 320`, rozměry 260 × 320,
  vyvážené tagy a **každá vlastní `clipPath id`** (rozšíří se stávající test jedinečnosti).
  „Tells the customers apart“ (tabulka dominantních barev výše): každé zvíře obsahuje svou dominantní barvu a **žádné nové nepoužívá
  dominantní barvu jiného zákazníka** (zobecnit test na tabulku `id → barva`, žádná nová
  duplicita). Kresba přes `fitted()` v oddělení se testuje stávajícím `it.each(SHOP_ITEMS.map(…))` „draws %s on the shelf“. Každá kresba obsahuje `<clipPath` s `rect … height="300"`.
- `src/game/shop.test.ts`: stávající testy katalogu (jedinečná id s prefixem, ceny 1–5,
  „unlocks“ existuje, nejlevnější první v oddělení, oddělení ≤ 6) platí i pro nové řádky bez
  úprav; přidá se jen kontrola `customer` oddělení: žabka + 4 nová, v tomto pořadí.
- `src/game/session.test.ts`: `it.each(['fox','hedgehog','owl','pig'])` po `buy('customer.<id>')` s dostatkem hvězd je zvíře ve frontě (podle testu žabky, čerstvá session).
- `src/data/lines.cs.test.ts`: 512 vět, text každé nové věty, cena ve větě odpovídá `price`
  (stávající test to dělá přes `SHOP_ITEMS`).
- `src/data/sfx.test.ts`: počet +8 (z 20 na 28), každé zvíře z `CUSTOMERS` má `hello` i `yum`
  (stávající test).
- Spuštění: `docker compose run --rm test`, `check`, `build`.

## Ruční ověření

Dev server `docker compose --profile dev up`, `http://localhost:5173/mlsna-abeceda/`, iPad na
šířku (1180 × 820) s dotykem. Hvězdičky a nákupy si připravit v konzoli přes save (jako u STEP-16).

- [ ] Obchůdek, oddělení zvířátek: žabka a čtyři nová, prkna na místě, kresby nejsou ořezané.
- [ ] Koupit každé zvíře: karta, věta, zachrastění při nedostatku, „přijde na návštěvu“.
- [ ] V kuchyni nechat přijít každé nové zvíře (v konzoli vynutit): přijde, pozdraví zvukem,
  dobrota mu zmizí v puse na správném místě, po snědení zvuk „mňam“.
- [ ] Všech osm zákazníků se střídá a žádný nepřijde dvakrát po sobě.
- [ ] Totéž na velikosti mobilu na šířku (844 × 390).
- [ ] Poslech 8 vět a 8 zvuků (hlasitost jako ostatní).

## DoD

- [ ] Všechna akceptační kritéria splněna
- [ ] Testy, `check` a build zelené
- [ ] 8 vět a 8 efektů vygenerováno, indexy jen přibyly
- [ ] Ruční ověření projito (nebo výslovně uvedeno, co ne)
- [ ] Výsledek implementace vyplněn, `docs/plan.md` aktualizován

## Schválení

Autor 1. 12. 2026 (nástěnka, bod 2: „4a“ = zboží a hlášky tak, jak jsou navržené) a v chatu
doslova: „U te mlsne abeceny pak hned spust implementaci i bez schvaleni planu a i vygeneruj ty
hlasy. Dovoluji to“.

## Výsledek implementace

Liška, ježek, sovička a prasátko (kresby `fox.ts`, `hedgehog.ts`, `owl.ts`, `pig.ts`), katalog, 8 vět (254 znaků), 8 efektů v manifestu. `mouth.y`: liška 0,55, ježek 0,55, sovička 0,50, prasátko 0,60.

**Ověření:** `check` (tsc + prettier) a `build` zelené; `test` zelený až na jediný test „has a clip and an up-to-date index entry“, který padá, dokud nejsou vygenerované hlasy (viz níž). Snímky headless Chromem (390 × 844, 844 × 390, 1440 × 900) ve scratchpadu ředitele `mlsna-shots/`. Zvuk a ruční klepání na tabletu nebyly ověřeny.

**Neprovedeno:** generování hlasů a efektů. Na Mini chybí klíč ElevenLabs (`~/.config/mlsna-abeceda/` neexistuje), takže `voice` skončil na „ELEVENLABS_API_KEY is missing“. `voice --dry-run` a `sfx --dry-run` jsou připravené (viz hlášení). Po doplnění klíče stačí `docker compose run --rm voice` a `docker compose run --rm sfx`.

