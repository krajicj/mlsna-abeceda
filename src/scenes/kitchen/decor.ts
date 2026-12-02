/**
 * What the child has bought for the kitchen (docs/navrh-hry.md 7.3a): a cat asleep on the floor in
 * the bottom right corner with a dog beside her, and a radio and an aquarium built into the counter,
 * each in place of one of its doors. None is furniture – all answer a tap: the cat stretches and
 * meows, the dog hops and barks, the radio bounces and plays a few notes, the aquarium wobbles and
 * bubbles. That is all they do, and that is the point: they are toys at the edge of the scene, they
 * cost nothing, break nothing and lead nowhere (rule 2).
 *
 * They never speak (no voice, no narrator) and they never touch the order: a tap during counting is
 * a meow and nothing else, so the child can play with them whenever she likes.
 *
 * What is owned is read at every `layout()`, and a purchase always arrives with a freshly built
 * kitchen (the shop is a scene of its own), so nothing here has to listen for one.
 */
import type { SfxPlayer } from '../../audio/sfx';
import { aquariumNiche, radioNiche, sleepingCat, sleepingDog } from '../../art/decor';
import { decorLayout } from '../../art/layout';
import { customerHelloSfx } from '../../data/sfx';
import type { DecorationId } from '../../data/shop';
import { createMotion, layer, place } from './dom';

/** The cat borrows the meow she greets with when she comes to the counter (STEP-10). */
const MEOW = customerHelloSfx('cat');
/** The radio has one sound of its own – a few notes, generated in STEP-16. */
const TUNE = 'decor.radio.tune';
/** The dog and the aquarium have a sound of their own (STEP-35), generated with the others. */
const BARK = 'decor.dog.bark';
const BUBBLE = 'decor.aquarium.bubble';
const STRETCH_MS = 420;
const HOP_MS = 320;
/** The bark is short; until it ends the dog ignores further taps. */
const BARK_MS = 900;
const WOBBLE_MS = 600;
/** The bubbling runs about a second and a half; until it ends the aquarium ignores taps. */
const BUBBLE_MS = 1600;
const WIGGLE_MS = 320;
/** The tune runs about two seconds; until it ends the radio ignores further taps. */
const TUNE_MS = 2200;

export interface DecorHandle {
  layout(stageWidth: number): void;
  destroy(): void;
}

export function createDecor(options: {
  readonly root: HTMLElement;
  readonly sfx: SfxPlayer;
  /** Read when the scene is built and at every `layout()`; a purchase comes with a new scene. */
  readonly owned: () => readonly DecorationId[];
}): DecorHandle {
  const wrap = layer('kitchen-decor');
  const catEl = layer('kitchen-decor-piece kitchen-cat');
  catEl.innerHTML = sleepingCat();
  const catTarget = layer('kitchen-decor-target');
  const radioEl = layer('kitchen-decor-piece kitchen-radio');
  const aquariumEl = layer('kitchen-decor-piece kitchen-aquarium');
  const dogEl = layer('kitchen-decor-piece kitchen-dog');
  dogEl.innerHTML = sleepingDog();
  const dogTarget = layer('kitchen-decor-target');
  // Targets last, so they win the tap where a drawing and a door overlap by a few pixels.
  wrap.append(radioEl, aquariumEl, catEl, dogEl, catTarget, dogTarget);
  options.root.append(wrap);

  const motion = createMotion();
  /** The radio is mid-tune; a second tap would only stack two melodies on top of each other. */
  let playing = false;
  /** The same guard for the dog's bark and the aquarium's bubbling. */
  let barking = false;
  let bubbling = false;

  function meow(): void {
    options.sfx.play(MEOW);
    motion.animate(
      catEl,
      [
        { transform: 'scaleX(1) scaleY(1)' },
        { transform: 'scaleX(1.06) scaleY(0.94)', offset: 0.45 },
        { transform: 'scaleX(1) scaleY(1)' },
      ],
      { duration: STRETCH_MS, easing: 'ease-in-out' },
    );
  }

  function bark(): void {
    if (barking) return;
    barking = true;
    options.sfx.play(BARK);
    motion.animate(
      dogEl,
      [
        { transform: 'translateY(0px) rotate(0deg)' },
        { transform: 'translateY(-6px) rotate(-2deg)', offset: 0.4 },
        { transform: 'translateY(0px) rotate(2deg)', offset: 0.75 },
        { transform: 'translateY(0px) rotate(0deg)' },
      ],
      { duration: HOP_MS, easing: 'ease-in-out' },
    );
    motion.after(BARK_MS, () => {
      barking = false;
    });
  }

  function bubble(): void {
    if (bubbling) return;
    bubbling = true;
    options.sfx.play(BUBBLE);
    motion.animate(
      aquariumEl,
      [
        { transform: 'translateX(0px)' },
        { transform: 'translateX(-3px)', offset: 0.25 },
        { transform: 'translateX(3px)', offset: 0.75 },
        { transform: 'translateX(0px)' },
      ],
      { duration: WOBBLE_MS, easing: 'ease-in-out' },
    );
    motion.after(BUBBLE_MS, () => {
      bubbling = false;
    });
  }

  function play(): void {
    if (playing) return;
    playing = true;
    options.sfx.play(TUNE);
    motion.animate(
      radioEl,
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-1.5deg)', offset: 0.3 },
        { transform: 'rotate(1.5deg)', offset: 0.7 },
        { transform: 'rotate(0deg)' },
      ],
      { duration: WIGGLE_MS, easing: 'ease-in-out' },
    );
    motion.after(TUNE_MS, () => {
      playing = false;
    });
  }

  catTarget.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    meow();
  });
  dogTarget.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    bark();
  });
  aquariumEl.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    bubble();
  });
  radioEl.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    play();
  });

  return {
    layout(stageWidth) {
      const boxes = decorLayout(stageWidth);
      const owned = new Set(options.owned());
      place(catEl, boxes.cat);
      place(catTarget, boxes.catTarget);
      place(radioEl, boxes.radio);
      radioEl.innerHTML = radioNiche(boxes.radio);
      const hasCat = owned.has('cat');
      catEl.hidden = !hasCat;
      catTarget.hidden = !hasCat;
      radioEl.hidden = !owned.has('radio');
      place(dogEl, boxes.dog);
      place(dogTarget, boxes.dogTarget);
      place(aquariumEl, boxes.aquarium);
      aquariumEl.innerHTML = aquariumNiche(boxes.aquarium);
      const hasDog = owned.has('dog');
      dogEl.hidden = !hasDog;
      dogTarget.hidden = !hasDog;
      aquariumEl.hidden = !owned.has('aquarium');
    },
    destroy() {
      motion.cancelAll();
      wrap.remove();
    },
  };
}
