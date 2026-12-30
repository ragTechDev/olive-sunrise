---
id: C-mother
type: character
status: candidate
---

# Character: Mother (Hala)

> Working name, role and words; to iterate together.

- **Name (and whether it is a working name):** Hala (working name); the player's mother, called Mother in the story.
- **Age / role in the street:** an adult; she keeps the family together in the family tent in [Tent City](../world/places/tent-city.md).
- **Skill:** ?
- **Small need:** ?
- **Arc:** in the opening she holds out the committee's pamphlet, sends the player to the old house first and passes them bread ([the tent scene](../story/chapters/ch1/scenes/d1-tent.md)).
- **Opinions:** ?
- **How they speak:** warm and practical, a mother's orders given gently. "Take water. And do not carry more than you can."
- **What they carry or own:** the blankets she folds, the family's bread, the paper notes she presses into the player's hand.
- **Look:** a long purple dress to the floor and grey sandals. She follows the player's headscarf (see [player choice](../systems/player-choice.md)): beside Nour, or a player with a headscarf, she wears a loose grey headscarf, thrown back; beside a player without one she wears none, and her hair shows: to the shoulder, parted in the middle, wavy and tied back low with a grey tie, in the hair colour the player chose. Her clothes are the same either way.
- **Where they are:** the family tent, sitting cross-legged on the floor, folding blankets.
- **Relationships:** the father, Lina and Rana; the player.
- **Pillar check:** she decides the player walks the safe paths first, and the family follows once the street is safe (pillar 2).
- **Never:** a figure of grief or pity (pillar 3).
- **Implementation:** `src/npcs/mother/`: `profile.ts` (look, place; `MOTHER_HAIR` is her hair without the scarf), `schedule.ts`, and the words in `dialogue/` (`anyday.ts`, `moments.ts`). Her look follows the player's through `familyLook` in `src/npcs/family.ts`.
