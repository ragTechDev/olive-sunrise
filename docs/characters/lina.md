---
id: C-lina
type: character
status: built
---

# Character: Lina

> Working name, role and words; to iterate together.

- **Name (and whether it is a working name):** Lina (working name).
- **Age / role in the street:** a teenager; the player's younger sister, in the family tent in [Tent City](../world/places/tent-city.md).
- **Skill:** ?
- **Small need:** something from the old house, anything; a small treat bought with cash (not built yet).
- **Arc:** ?
- **Opinions:** ?
- **How they speak:** sleepy in the morning, hopeful. "Bring me something from the house!"
- **What they carry or own:** ?
- **Look:** a long yellow dress to the floor and sandals. She follows the player's headscarf (see [player choice](../systems/player-choice.md)): beside Nour, or a player with a headscarf, she wears a loose pink headscarf, thrown back; beside a player without one she wears none, and her hair shows: loose past the shoulders, swept to one side, straight and behind her shoulders, in the hair colour the player chose, unless it is grey or white: a teenager's hair is neither, so she keeps her own black (`LINA_COLOURS`). Her clothes are the same either way.
- **Where they are:** the family tent, stretching and yawning in the family bed.
- **Relationships:** the mother, the father and Rana; the player.
- **Pillar check:** ?
- **Never:** a figure of pity (pillar 3).
- **Implementation:** `src/npcs/lina/`: `profile.ts` (look, place; `LINA_HAIR` is her hair without the scarf), `schedule.ts`, and the words in `dialogue/` (`anyday.ts`, `moments.ts`). Her look follows the player's through `familyLook` in `src/npcs/family.ts`.
