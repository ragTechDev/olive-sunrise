---
id: S-stamina
type: system
status: built
code: src/systems/stamina/
---

# System: Stamina, fatigue and food (shown on the body)

- **Where:** (`src/systems/stamina/`).
- **Player-facing goal (one sentence):** Nour does heavy work on a full stomach and a rested body, so she reads how she is doing from how she looks, eats when she tires, and sleeps off a hard day.
- **Pillars served:** 1 (eating and rest visibly change her); 2 (food comes from neighbours and the shelter, and she brings it home); 3 (tiredness is shown with care, never as spectacle); 5 (nothing is lost when she gives out: she rests and goes on).
- **Model:** the way Harvest Moon does it. There is no meter on screen. Two hidden numbers, and the avatar's body shows them. Chapter 1 is a placeholder while the world is built, so the numbers are tuned loosely.
- **Stamina** (hidden, a percentage of full, 0 to 100): heavy work (clearing a pile costs 10%) spends it; food restores 20 to 40% (bread, dates, a bowl at the give-out), and no meal fills her past 80%; sleep alone restores none of it: she wakes and her mother feeds her (the morning meal, up to `MORNING_STAMINA`, never full), and after a faint the morning is the same, with Hiba's bread. Walking and talking are free. States, by how much is left (`TIRED_AT`, `WORN_AT` and `SPENT_AT` in `src/systems/stamina/tuning.ts`):
  1. **Fine:** no sign.
  2. **Tired** (50% or less): she wipes her brow with a handkerchief, once, as she reaches it.
  3. **Worn** (30% or less): she stoops, once, as she reaches it, then walks upright again.
  4. **Spent** (10% or less): she sits down on the ground, once, as she reaches it, then gets up again.
  5. **Out:** at 0, if she keeps working, she passes out: a slow fall (stooping, sitting, lying) and her face turns green. She is carried off to the medical tent and the day is lost (below).
- **Fatigue** (hidden, builds over days): it rises each time she works while stamina is spent or out (and more when she passes out), and sleep lowers it (the night itself, not the meal), but only part of it, so a few hard days in a row catch up with her. Eating does not touch it. States:
  1. **None:** no sign.
  2. **Weary:** she holds her head and shakes it, once, as she reaches it.
  3. **Worn out:** she sits holding her head, once, and her face stays blue, drained down from the top. Heavy work waits until she has slept.
- **Shown once, slowly:** each state is acted out one time, at the moment it is reached, as a sequence of 5 to 10 frames at 0.7 seconds a frame, and she stops where she is for it: the player cannot move her until it ends, and she faces front. She can still keep what she holds. It does not repeat on a timer. After it she is upright and walking as before: the slouch belongs to the acting only. Two things stay: the blue on her face (drained) and lying (passed out). Whatever her action brought comes first: a find flying to her hands, a conversation, a fade into a new place all play out, and only then is the state acted out. When the acting ends she says a few words alone, in her own box (`AFTER` in `src/systems/stamina/text.ts`, one line for each of tired, worn, spent, weary and drained); passing out has its own wake-up lines. Stepping back up (eating, sleeping) is not acted out: she just straightens. It can happen again after food, once.
- **When she gives out:** she lies where she fell for about six seconds. Neighbours carry her to the cot in the [medical tent](../world/places/medical-tent.md) in Tent City, where the nurse Hiba talks to her, the screen fades, and the rest of that day is lost: she wakes there the next morning (sunrise, any day from Day 1) fed (`MORNING_STAMINA`, and sleep takes part of the fatigue off), says where she is, and goes on. Everything she carried and every pile she cleared is kept; nobody is hurt and nothing is taken away (pillar 5). It is a setback, never a punishment: someone carried her, someone left bread. The words before it hint at it: the spent animation's line says one more pile and she faints and the day is gone.
- **Bedtime and the morning meal:** at night she uses her mattress and is asked "Go to bed?" (Yes or No); Yes skips any supper and fades to sunrise. At wake-up she already holds her mother's bread and eats it (no dialogue before or after), and her stamina refills to `MORNING_STAMINA` (80%): the refill is seen as her body straightening and the eating, not a number. The family table filled by many hands (pillar 2) is this meal.
- **Teaching it (Day 1):** she begins the day hungry (20%). Her mother passes her bread, she eats it (to 65%) and straightens. Later the second pile of rubble makes her wipe her brow (65% less two piles of 10% is 45%, under the 50% of tired); a neighbour shares food; the give-out gives a bowl and a bag for home. The story never forces a pass-out.
- **Inputs and actions used:** eating (A on food), heavy work (clearing her own piles, or a neighbour's, which costs strength and is not counted in the story), sleep.
- **Data needed:** `stamina` (percent, 0 to 100), `fatigue` (0 to 10), saved with the game. Saves before version 6 held stamina in olives (0 to 10); loading one multiplies it by 10, so she has the same fraction of full.
- **Edge cases:** food is always available on Day 1 (the give-out stays open to dusk). No state may block the quest chain: at worst she waits, eats or sleeps, and each of those is always possible. She can still walk, talk and trade in every state.
- **Definition of done:** with no meter on screen, the player can tell from Nour's body when she is tired, worn, spent and out, and when she is weary or worn out; eating and sleeping visibly undo them.
- **Out of scope:** hunger over days, cooking, food spoiling, a bath or hot spring that lowers fatigue (later), a stamina upgrade.

## Assets and engine actions needed
New avatar states in pixel-sprites: wiping the brow with a handkerchief, hunched standing, sitting on the ground, passed out with a green face; holding the head and shaking it, and sitting holding the head with a blue face. The olive icon stays for text only. The engine needs nothing new.
