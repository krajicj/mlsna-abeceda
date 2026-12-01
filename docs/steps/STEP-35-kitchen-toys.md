# STEP-35 · Hračky do kuchyně II: pejsek a akvárium s rybičkou

Status: done
Milník: M3 · Po: [STEP-32](./STEP-32-shop-departments.md) · Plán: [plan.md](../plan.md) · Návrh: [navrh-hry.md](../navrh-hry.md) kap. 7 (body 3a a 3c)

## Shrnutí

Oddělení hraček do kuchyně má kočičku a rádio. Tenhle krok přidá **pejska a akvárium s rybičkou
za 5 ★ každé**. Obojí je živé jako dnešní hračky (návrh 7.3a): pejsek spí na podlaze vedle
kočičky a na klepnutí **štěkne a zavrtí ocáskem**, akvárium stojí v dvířkách linky vedle rádia
a na klepnutí rybička **probublá**. Nic se nečte, nic nevede dál, nic nepřeruší objednávku
(pravidlo 2). Přibudou 4 věty obchodu (119 znaků podle odhadu v plánu) a 2 zvuky.

## Rozsah

**V rozsahu**

- Data: `DecorationId` += `dog`, `aquarium`, 2 řádky katalogu.
- Kresba: `sleepingDog()`, `aquariumNiche()` (+ `aquariumSet()` pro regál) v `src/art/decor.ts`.
- Geometrie: `decorLayout()` dostane `dog`, `dogTarget`, `aquarium` (`src/art/layout.ts`).
- Scéna kuchyně: `createDecor()` ovládá i pejska a akvárium (`src/scenes/kitchen/decor.ts`).
- Zvuk: `decor.dog.bark`, `decor.aquarium.bubble` v `src/data/sfx.ts`.
- Regál obchodu: `shopGoodArt()` dostane dvě větve.
- Hlas: 4 věty (`shop.ask.decor.*`, `shop.bought.decor.*`).
- Návrh: `docs/navrh-hry.md` bod 3a doplnit o pejska a akvárium.
- Testy, generování 4 vět (`voice`) a 2 efektů (`sfx`).

**Mimo rozsah**

- Další hračky, hračky, které odpovídají na jiné gesto než klepnutí, hračky mluvící hlasem.
- Pohyb rybičky mimo jednu animaci při klepnutí, štěně jako zákazník.
- Změna kočičky a rádia (zůstávají beze změny).

## Implementace

**Soubory**

```
src/data/shop.ts              (změna) DecorationId, ShopItemId, 2 řádky SHOP_ITEMS
src/data/lines.cs.ts          (změna) SHOP_TEXTS += 2 řádky
src/data/lines.cs.test.ts     (změna) počet +4
src/data/sfx.ts               (změna) 2 efekty
src/data/sfx.test.ts          (změna) počet +2
src/art/decor.ts              (změna) DECOR_DOG_*, sleepingDog(), AQUARIUM_*, aquariumSet(), aquariumNiche()
src/art/svg.ts                (změna) PALETTE += furDog, furDogDark, water, waterLight, fish
src/art/layout.ts             (změna) DecorLayout += dog, dogTarget, aquarium
src/art/layout.test.ts        (změna) decorLayout: nové boxy
src/art/art.test.ts           (změna) rozměry nových kreseb
src/art/shop.ts               (změna) shopGoodArt: větve dog, aquarium
src/scenes/kitchen/decor.ts   (změna) pejsek a akvárium
src/scenes/kitchen/style.css  (změna) .kitchen-dog, .kitchen-aquarium
src/game/shop.test.ts         (změna) DECORATIONS += dog, aquarium
public/audio/voice/cook/      (nové)  shop.{ask,bought}.decor.{dog,aquarium}.mp3
public/audio/voice/index.json (změna) 4 nové záznamy
public/audio/sfx/             (nové)  decor.dog.bark.mp3, decor.aquarium.bubble.mp3 + index.json
```

**Knihovny:** žádné nové.

**Kroky**

1. **Data.** `DecorationId = 'cat' | 'radio' | 'dog' | 'aquarium'`. Řádky
   `{ id: 'decor.dog', kind: 'decoration', price: 5, label: 'pejsek', unlocks: 'dog' }` a
   `{ id: 'decor.aquarium', …, label: 'akvárium', unlocks: 'aquarium' }` za rádio.
2. **Kresba** podle vzoru kočičky a rádia (jedna pevná přirozená velikost jako exportovaná
   konstanta): `DECOR_DOG_WIDTH = 120`, `DECOR_DOG_HEIGHT = 68`, pejsek stočený na podlaze, uši
   a ocásek; `AQUARIUM_WIDTH = 76`, `AQUARIUM_HEIGHT = 56`, `aquariumSet()` je akvárium s vodou,
   rybičkou a bublinkami, `aquariumNiche(panel)` ho zasadí do dvířek linky jako `radioNiche()`
   (stejný rámeček dřeva). Barvy: `furDog` `#C79A6B`, `furDogDark` `#8E6A45`, `water` `#BDE3F5`, `waterLight` `#E6F5FC`, `fish` `#F28C1E`.
3. **Geometrie.** `decorLayout()`: `dog` stojí na podlaze **vlevo od kočičky** s mezerou 24 px
   (`dog.x = cat.x − 24 − DECOR_DOG_WIDTH`, `dog.y = STAGE_HEIGHT − CAT_MARGIN_Y − DECOR_DOG_HEIGHT` = 692, tedy stejné `y` i výška jako kočička, takže `dog.y ≥ FLOOR_TOP`), `dogTarget` je ten box
   vyrostlý nahoru na 88 px (stejné pravidlo jako `catTarget`), `aquarium` je **předposlední**
   dvířka linky (`panels[panels.length − 2]`), rádio zůstává v posledních. `dogTarget` se s dvířky rádia překrývá o 6 px (stejně jako dnešní `catTarget`, tolerováno); DOM pořadí v `wrap.append` je `radioEl, aquariumEl, catEl, dogEl, catTarget, dogTarget`, takže cíle jsou nahoře a vyhrávají. Pozor na stávající test
   „Object.values(decorLayout)“: platí pro všechny boxy, takže nové boxy musí splnit totéž co
   kočka (uvnitř jeviště, ≥ 8 px od kuchyňských boxů, pilulek a nosiče číslice).
4. **Scéna.** `createDecor()` přidá `dogEl`, `dogTarget` a `aquariumEl` stejně jako kočičku
   a rádio: skrývá je podle `owned()`, vybavuje `pointerdown`. Pejsek: `options.sfx.play(BARK)`
   a animace `rotate` ocásku nelze (jeden SVG), proto lehké zavrtění celého pejska
   (`rotate(-2deg) → 2deg → 0`, 320 ms) a poskočení. Akvárium: `options.sfx.play(BUBBLE)`
   a celé akvárium se zakolébá (`aquariumEl`; jediný SVG, rybičku samotnou nelze, je to záměrné zjednodušení návrhu: `translateX` ±3 px, 600 ms), po dobu zvuku (`BUBBLE_MS = 1600`) další klepnutí ignoruje (jako rádio). Pejsek: poskočení `translateY(0 → −6px → 0)` 320 ms, `transform-origin: bottom center`, ochrana proti štěkání přes sebe `BARK_MS = 900`. Rámec dřeva se vytáhne do sdílené `nicheFrame(panel, inner)` a `radioNiche()` i `aquariumNiche()` ji volají (žádný druhý rámec); kresba se škáluje `(panel.height − 28) / AQUARIUM_HEIGHT` a středí.
5. **Zvuk.** `decor.dog.bark` (krátké veselé štěknutí kresleného pejska, 0,8 s) a
   `decor.aquarium.bubble` (jemné bublání vody v akváriu, 1,5 s), prompty `short happy cartoon dog bark, single woof, clean, no music` a `gentle water bubbling in a small aquarium, soft, clean, no music`.
6. **Regál.** `shopGoodArt`: `case 'dog'` → `fitted(sleepingDog(), …)`, `case 'aquarium'` →
   `fitted(aquariumSet(), …)`. Vnitřní `switch` je vyčerpávající.
7. **Věty** v `SHOP_TEXTS` (Kontrakt). Manifest +4 (po STEP-34 z 576 na **580**; testy drží absolutní čísla 580 a 30 efektů, komentáře se rozšíří).
8. **Hlas a zvuk.** `voice --dry-run` ukáže přesně 4 nové věty a 0 změněných, `sfx --dry-run` přesně
   2 nové efekty, potom `voice` a `sfx`.
9. `test`, `check`, `build` a ruční ověření.

**Klíčová rozhodnutí**

1. **Pejsek vedle kočičky, ne na dvířkách.** Podlaha vpravo dole je jediné volné místo, které
   nic nepoužívá. Pejsek je napravo od středu a nepotká se s pilulkou slabikáře vlevo dole.
2. **Akvárium v dvířkách vedle rádia.** Linka má za 1024 px tři dvířka, takže při koupi obou hraček
   zbyde jedna normální vlevo; od 1296 px čtyři. Návrh kap. 7 bod 3c to tak slibuje.
3. **Hračky nikdy nemluví** (7.3a): zvuk, ne věta. Jediný hlas je vypravěč.
4. **Zvuk štěkání není zvuk zákazníka**: pejsek není zákazník, má vlastní id `decor.dog.bark`
   a nezasahuje do `customer.*`.

## Kontrakt

```ts
// src/data/shop.ts
export type DecorationId = 'cat' | 'radio' | 'dog' | 'aquarium';

// src/art/decor.ts
export const DECOR_DOG_WIDTH = 120;  export const DECOR_DOG_HEIGHT = 68;
export const AQUARIUM_WIDTH = 76;    export const AQUARIUM_HEIGHT = 56;
export function sleepingDog(): string;                 // viewBox 0 0 120 68
export function aquariumSet(): string;                 // viewBox 0 0 76 56
export function aquariumNiche(panel: Rect): string;    // jako radioNiche()

// src/art/layout.ts
export interface DecorLayout {
  readonly cat: Rect; readonly catTarget: Rect; readonly radio: Rect;   // beze změny
  readonly dog: Rect;        // podlaha, vlevo od kočičky o 24 px
  readonly dogTarget: Rect;  // dog vyrostlý nahoru na 88 px
  readonly aquarium: Rect;   // předposlední dvířka linky; je cílem klepnutí
}
```

Katalog:

| id | label | kind | price | unlocks |
|---|---|---|---|---|
| `decor.dog` | pejsek | decoration | 5 | `dog` |
| `decor.aquarium` | akvárium | decoration | 5 | `aquarium` |

Hlášky (schválil autor, „4a“):

| id | text |
|---|---|
| `shop.ask.decor.dog` | Chceš koupit pejska za pět hvězdiček? |
| `shop.bought.decor.dog` | Pejsek je tvůj! |
| `shop.ask.decor.aquarium` | Chceš koupit akvárium s rybičkou za pět hvězdiček? |
| `shop.bought.decor.aquarium` | Akvárium je tvoje! |

Zvuky: `decor.dog.bark`, `decor.aquarium.bubble`.

**Příklad:** `ownedDecorations(stars)` s koupeným pejskem vrací `['dog']`; `decorLayout(1024).dog.x`
= `880 − 24 − 120` = 736, `aquarium` = druhá dvířka (x 362).

## Akceptační kritéria

- KDYŽ se otevře oddělení hraček, PAK jsou v něm kočička, rádio, pejsek a akvárium v tomto
  pořadí a dvě buňky jsou prázdné.
- KDYŽ dcera koupí pejska, PAK vypravěč řekne „Pejsek je tvůj!“ a v kuchyni spí na podlaze vlevo od
  kočičky.
- KDYŽ klepne na pejska, PAK štěkne a zavrtí se; klepnutí během objednávky objednávku
  nepřeruší.
- KDYŽ koupí akvárium, PAK stojí v dvířkách linky vedle rádia (nebo na místě druhých dvířek při
  třech) a při klepnutí zabublá a zakolébá se; další klepnutí během zvuku nic nespustí.
- KDYŽ hračku nemá, PAK se v kuchyni nevykreslí a nereaguje na klepnutí.
- KDYŽ se změní šířka jeviště, PAK pejsek i akvárium zůstanou na místech podle `decorLayout()`.
- KDYŽ jsou koupené všechny čtyři hračky, PAK se žádná nepřekrývá s ostatními (≥ 8 px) ani
  s kuchyňskými boxy a každý cíl má ≥ 88 px.
- KDYŽ spustím `voice --dry-run` a `sfx --dry-run` po vygenerování, PAK ukážou `0 new · 0 changed`.

## Testy

- `src/art/layout.test.ts` (`decorLayout`): stávající testy (uvnitř jeviště, ≥ 8 px od
  kuchyně a od pilulek a nosiče číslice) platí pro všechny boxy včetně nových; přidat: pejsek na
  podlaze a vlevo od kočičky ≥ 8 px, `dogTarget` ≥ 88 px a končí na dolní hraně pejska,
  `aquarium` je předposlední dvířka a není shodné s rádiem, cíle ≥ 88 px, pro 1024, 1200
  i 1366.
- `src/art/art.test.ts`: `sleepingDog()` a `aquariumSet()` mají `viewBox` a rozměry z konstant,
  vyvážené tagy; `shopGoodArt` pro oba (stávající `it.each(SHOP_ITEMS…)`).
- `src/game/shop.test.ts`: `DECORATIONS` včetně nových; oddělení `decoration` má čtyři věci v pořadí
  kočička, rádio, pejsek, akvárium; `ownedDecorations` v pořadí katalogu.
- `src/data/lines.cs.test.ts`: +4 věty, texty a cena ve větě. `src/data/sfx.test.ts`: +2.
- `ownedDecorations` s koupeným pejskem vrací `['dog']`; limit oddělení ≤ 6 platí beze změny. Test vzdálenosti pejska od kočičky a cílů od cílů (mimo pásek dvířek rádia).
- Scéna kuchyně nemá automatické testy (jen `pacing.test.ts`), chování se ověřuje ručně.
- Spuštění: `docker compose run --rm test`, `check`, `build`.

## Ruční ověření

Dev server `docker compose --profile dev up`, iPad na šířku (1180 × 820), nákupy přes save.

- [ ] Oddělení hraček: čtyři věci, kresby čitelné, dvě buňky prázdné.
- [ ] Koupit pejska: v kuchyni leží vedle kočičky, klepnutí štěkne a zavrtí se.
- [ ] Koupit akvárium: v dvířkách vedle rádia, klepnutí zabublá, rybička se zakolébá.
- [ ] Klepat na hračky během počítání objednávky: objednávka se nepřeruší.
- [ ] Všechny čtyři hračky najednou: nic se nepřekrývá, kuchyně vypadá pořád čistě.
- [ ] Totéž v rozměru mobilu na šířku (844 × 390).
- [ ] Poslech 4 vět a 2 zvuků.

## DoD

- [ ] Všechna akceptační kritéria splněna
- [ ] Testy, `check` a build zelené
- [ ] 4 věty a 2 efekty vygenerovány, indexy jen přibyly
- [ ] Ruční ověření projito (nebo výslovně uvedeno, co ne)
- [ ] Výsledek implementace vyplněn, `docs/plan.md` aktualizován

## Schválení

Autor 1. 12. 2026 („4a“) a v chatu doslova: „U te mlsne abeceny pak hned spust implementaci i
bez schvaleni planu a i vygeneruj ty hlasy. Dovoluji to“.

## Výsledek implementace

Pejsek (na podlaze vlevo od kočičky, štěkne a poskočí) a akvárium (v předposledních dvířkách linky, zabublá a zakolébá se), 4 věty (119 znaků podle odhadu, skutečně dohromady 80 vět = 2 076 znaků), 2 efekty. Rámec výklenku sdílí rádio i akvárium (`nicheFrame`).

**Ověření:** `check` (tsc + prettier) a `build` zelené; `test` zelený až na jediný test „has a clip and an up-to-date index entry“, který padá, dokud nejsou vygenerované hlasy (viz níž). Snímky headless Chromem (390 × 844, 844 × 390, 1440 × 900) ve scratchpadu ředitele `mlsna-shots/`. Zvuk a ruční klepání na tabletu nebyly ověřeny.

**Neprovedeno:** generování hlasů a efektů. Na Mini chybí klíč ElevenLabs (`~/.config/mlsna-abeceda/` neexistuje), takže `voice` skončil na „ELEVENLABS_API_KEY is missing“. `voice --dry-run` a `sfx --dry-run` jsou připravené (viz hlášení). Po doplnění klíče stačí `docker compose run --rm voice` a `docker compose run --rm sfx`.

