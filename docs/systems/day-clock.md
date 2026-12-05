---
id: S-day-clock
type: system
status: built
---

# System: Day Clock and the Sun Arc

- **Owner:** code owner (the words and numbers are in `src/content/ch1/day-1/clock.ts`).
- **Player-facing goal (one sentence):** Daylight is the working day: with no artificial light, the sun decides how long Nour can be out doing things (and, later, how long the solar panel charges), and when it sets she makes her way back to the tent to sleep.
- **Pillars served:** 5 (cozy rhythm: nothing is lost when the sun sets, and she is turned down in her own gentle words); 1 (the sky and the arc show time, never only a number).
- **Rules:**
  - The day starts at 06:00 and runs about fifteen minutes of play to sunset (19:00), then the clock holds there until she sleeps. No new day begins by itself; nothing is lost to the evening.
  - From 17:30 the light turns gold and darkens toward a blue-brown night, and Nour says once that it is time to head back.
  - After sunset she can walk (and open the map, to leave the old house) but she cannot do anything: every press of A is turned down with her own line ("It is too dark. I can't do it."), in different words each time.
  - The sun lights the street: outdoors, everything that stands and everyone who walks casts a shadow on the ground, long when the sun is low and short at midday, swinging from south-west at sunrise to south-east at sunset (the sun is kept off due east and west and above a lowish angle, so no shadow lies flat along the ground like a stripe); the art is shaded to face the sun. After sunset there are no sun shadows. This is the kit's light and shadow engine (`sunLight`, `setLight`, `mapDrawables({ light })`, `avatarShadow`), driven by `src/game/sun.ts`.
  - Every tent has a lantern, and indoors it is the light: everything in the room throws a shadow away from the flame, kept to the floor of the tent (fainter the further it is from it), the flame flickers, and a warm glow fades into the dark of the room. The room is faint by day and strong at night (never so dark that the way cannot be seen). This is the kit's point light (`castPointShadow`, `buildGlow`, `buildDarkness`), driven by `src/game/lamps.ts`; the family tent's lantern is at its right-hand end, out of the way of the family.
  - Walking into the family tent after sunset puts her to bed: a fade, then the next morning at sunrise with everything she did kept.
  - A small sun travels along an arc at the top right: up in the morning, highest at midday, down in the evening, with the part of the day in words. No clock numbers.
  - It is hidden in the opening shot and the tent scene, and shows once Nour has set out.
- **Inputs and actions used:** none (it only reads the story's clock).
- **Data needed:** `story.clock` (the engine's `createClock`), `DAY_SECONDS`, `SUNRISE`, `SUNSET`.
- **Edge cases:** the sun stays set for as long as the player likes; at the old house at dusk she opens the map and goes back to Tent City, then walks to her tent; the blue tent does not put her to bed, only the family tent; Day 2 has no content yet, so the morning picks up where she left off.
- **Definition of done:** the arc moves from morning to evening in a full run and never wraps or ends the day.
- **Out of scope:** stamina and coins (a later proposal in `docs/ideas/`); the solar panel's charge following the sun; neighbours packing up at dusk; an evening scene with the family; Day 2.

## Assets and engine actions needed
None: the arc is drawn in the page's own paper style.
