---
id: S-day-clock
type: system
status: built
code: src/systems/day-clock/, src/render/sun.ts, src/render/lamps.ts
---

# System: Day Clock, light and shadow

- **Where:** (the words and numbers are in `src/systems/day-clock/`: `tuning.ts` and `text.ts`).
- **Player-facing goal (one sentence):** Daylight is the working day: with no artificial light, the sun decides how long Nour can be out doing things (and, later, how long the solar panel charges), and when it sets she makes her way back to the tent to sleep.
- **Pillars served:** 5 (cozy rhythm: nothing is lost when the sun sets, and she is turned down in her own gentle words); 1 (the light and shadows show time, never only a number).
- **Rules:**
  - The day starts at 06:00 and runs about fifteen minutes of play to sunset (19:00), then the clock holds there until she sleeps. No new day begins by itself; nothing is lost to the evening.
  - From 17:30 the light turns gold and darkens toward a blue-brown night, and Nour says once that it is time to head back.
  - After sunset she can walk (and open the map, to leave the old house) but she cannot do anything: every press of A is turned down with her own line ("It is too dark. I can't do it."), in different words each time.
  - The sun lights the street: outdoors, everything that stands and everyone who walks casts a shadow on the ground, long when the sun is low and short at midday, swinging from south-west at sunrise to south-east at sunset (the sun is kept off due east and west and above a lowish angle, so no shadow lies flat along the ground like a stripe); the art is shaded to face the sun. After sunset there are no sun shadows. This is the kit's light and shadow engine (`sunLight`, `setLight`, `mapDrawables({ light })`, `avatarShadow`), driven by `src/render/sun.ts`.
  - Every tent has a lantern, and indoors it is the light: everything in the room throws a shadow away from the flame, kept to the floor of the tent (fainter the further it is from it), the flame flickers, and a warm glow fades into the dark of the room. The room is faint by day and strong at night (never so dark that the way cannot be seen). This is the kit's point light (`castPointShadow`, `buildGlow`, `buildDarkness`), driven by `src/render/lamps.ts`; the family tent's lantern is at its right-hand end, out of the way of the family.
  - Walking into the family tent after sunset puts her to bed: a fade, then the next morning at sunrise with everything she did kept.
  - Time shows in the world, not in a widget: shadows move as before, and the outdoor light is graded by the hour (dawn pink-gold, morning clear and warm, midday neutral, afternoon amber, evening orange into violet, night deep blue; lamps still glow). No sun arc, no clock numbers in the world.
  - The one exception is Nour's phone, once she has it: its panel shows HH:MM (see [S-phone](phone.md)).
- **Inputs and actions used:** none (it only reads the story's clock).
- **Data needed:** `story.clock` (the engine's `createClock`), `DAY_SECONDS`, `SUNRISE`, `SUNSET`.
- **Travel takes time:** a trip between Tent City and Fig Lane (by the map) costs an hour of the day each way (`TRAVEL_HOURS`), and the clock never runs past sunset because of it. The phone drains and charges over those hours like any others.
- **Edge cases:** the sun stays set for as long as the player likes; at the old house at dusk she opens the map and goes back to Tent City, then walks to her tent; the blue tent does not put her to bed, only the family tent; Day 2 has no content yet, so the morning picks up where she left off.
- **Definition of done:** the light and shadows move from morning to evening in a full run and never wrap or end the day.
- **Out of scope:** the solar panel's charge following the sun; neighbours packing up at dusk; an evening scene with the family; Day 2.

## Assets and engine actions needed
None: the grade is one colour overlay drawn by the game (a kit helper if another game would want it).

## Evening and night (as built)

The sun sets at 19:00 and Nour thinks, in a box with her face, that it is getting late and she should head home. The clock keeps running through the dusk and the light deepens until it is wholly dark at 21:00, where the clock holds until she sleeps. In the dark she can walk and use the map, but everything else is turned down in her own words. The few lights of Tent City (the stove and the lanterns) glow brighter as it darkens, to guide her back. She sleeps by using her own mattress in the family tent, with empty hands: a box asks "Go to bed?" (Yes or No). No closes it and she is free; Yes fades to the next sunrise with no supper and no walk to bed. Before 19:00 she says it is too early. A trip by the map fades slowly out and in to show the hour going by.
