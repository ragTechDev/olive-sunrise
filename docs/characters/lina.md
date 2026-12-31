---
id: C-lina
type: character
status: built
---

# Character: Lina

> Working name, role and words; to iterate together.

- **Name (and whether it is a working name):** Lina (working name).
- **Age / role in the street:** a teenager; the player's younger sister, in the family tent in [Tent City](../world/places/tent-city.md) (`P-tent-city`).
- **Skill:** ?
- **Small need:** something from the old house, anything ("Even a spoon."); a small treat bought with cash (not built yet).
- **Arc:** ?
- **First meeting:** none: she is family, met in the opening already at home ([the tent scene](../story/chapters/ch1/scenes/d1-tent.md)), not through a first-meeting memory.
- **Opinions:** ?
- **How they speak:** sleepy in the morning, hopeful. "Is the olive tree still there? Tell me it is!"
- **What they carry or own:** ?
- **Look:** a long yellow dress to the floor and sandals. She follows the player's headscarf (see [player choice](../systems/player-choice.md)): beside Nour, or a player with a headscarf, she wears a loose pink headscarf, thrown back; beside a player without one she wears none, and her hair shows: loose past the shoulders, swept to one side, straight and behind her shoulders. Her hair takes the player's colour when it is a natural one a teenager has (black, brown, auburn, red or blonde); beside grey, white or a dyed pink or blue she keeps her own black. Her clothes are the same either way. Only she and the mother follow the player's hair colour; the father and Rana keep their own (#117).
- **Where they are:** the family tent in Tent City (`P-tent-city`), stretching and yawning in the family bed.
- **Relationships:** the player (`C-nour`), her older sibling; the mother (`C-mother`), the father (no file yet: ?) and Rana (no file yet: ?).
- **Pillar check:** ?
- **Never:** a figure of pity (pillar 3).
- **Implementation:** `src/npcs/lina/`: `profile.ts` (look, place; `LINA_HAIR` is her hair without the scarf, `LINA_COLOURS` the player's colours she takes), `schedule.ts`, and the words in `dialogue/` (`anyday.ts`, `moments.ts`). Her look follows the player's through `familyLook` in `src/npcs/family.ts`.
