---
id: S-stamina
type: system
status: specced
---

# System: Stamina, fatigue and food (shown on the body)

- **Where:** (`src/systems/stamina/`).
- **Player-facing goal (one sentence):** Nour does heavy work on a full stomach and a rested body, so she reads how she is doing from how she looks, eats when she tires, and sleeps off a hard day.
- **Pillars served:** 1 (eating and rest visibly change her); 2 (food comes from neighbours and the shelter, and she brings it home); 3 (tiredness is shown with care, never as spectacle); 5 (nothing is lost when she gives out: she rests and goes on).
- **Model:** the way Harvest Moon does it. There is no meter on screen. Two hidden numbers, and the avatar's body shows them. Chapter 1 is a placeholder while the world is built, so the numbers are tuned loosely.
- **Stamina** (hidden, 0 to 10; the olive is only a unit now): heavy work (clearing a pile costs 1) spends it; food restores 2 to 4 (bread, dates, a bowl at the give-out); sleep restores the rest. Walking and talking are free. States, by how much is left:
  1. **Fine:** no sign.
  2. **Tired:** she wipes her brow with a handkerchief, once, as she reaches it.
  3. **Worn:** she stoops, and stays stooped.
  4. **Spent:** she sits down on the ground when she stands still.
  5. **Out:** at 0, if she keeps working, she passes out: a slow fall (stooping, sitting, lying) and her face turns green.
- **Fatigue** (hidden, builds over days): it rises each time she works while stamina is spent or out (and more when she passes out), and sleep lowers it, but only part of it, so a few hard days in a row catch up with her. Eating does not touch it. States:
  1. **None:** no sign.
  2. **Weary:** she holds her head and shakes it, once, as she reaches it.
  3. **Worn out:** her face turns blue and she sits on the ground holding her head. Heavy work waits until she has slept.
- **Shown once, slowly:** each state is acted out one time, at the moment it is reached, as a sequence of 5 to 10 frames at 0.7 seconds a frame, and only while she stands still (if she is walking, it waits until she stops). It does not repeat on a timer. After it, the states that stay leave her in their pose: stooped (worn), sitting when still (spent), sitting blue with her head in her hands (drained), lying (passed out). The small ones, the brow wiped (tired) and the head shaken (weary), end and she goes on as before. Stepping back up (eating, sleeping) is not acted out: she just straightens. It can happen again after food, once.
- **When she gives out:** she lies for about six seconds, then wakes where she is, on her feet, with a little stamina back. No lost progress, no timer, nobody is hurt (pillar 5). A neighbour may notice and offer food or a seat.
- **Teaching it (Day 1):** she begins the day hungry (stamina 2). Her mother passes her bread, she eats it and straightens. Later the third rubble makes her wipe her brow; a neighbour shares food; the give-out gives a bowl and a bag for home. The story never forces a pass-out.
- **Inputs and actions used:** eating (A on food), heavy work (clearing her own piles, or a neighbour's, which costs strength and is not counted in the story), sleep.
- **Data needed:** `stamina` (0 to 10), `fatigue` (0 to 10), saved with the game.
- **Edge cases:** food is always available on Day 1 (the give-out stays open to dusk). No state may block the quest chain: at worst she waits, eats or sleeps, and each of those is always possible. She can still walk, talk and trade in every state.
- **Definition of done:** with no meter on screen, the player can tell from Nour's body when she is tired, worn, spent and out, and when she is weary or worn out; eating and sleeping visibly undo them.
- **Out of scope:** hunger over days, cooking, food spoiling, a bath or hot spring that lowers fatigue (later), a stamina upgrade.

## Assets and engine actions needed
New avatar states in pixel-sprites: wiping the brow with a handkerchief, hunched standing, sitting on the ground, passed out with a green face; holding the head and shaking it, and sitting holding the head with a blue face. The olive icon stays for text only. The engine needs nothing new.
