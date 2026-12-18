---
id: C-name
type: character
status: idea
---

# Character: [Name]

> Copy to `docs/characters/<name>.md`. Fill in `id` (`C-` plus a short name) and delete this line. Leave a field as `?` if unknown. Working names are placeholders.

- **Name (and whether it is a working name):**
- **Age / role in the street:**
- **Skill:** what they know that Nour does not.
- **Small need:** one concrete thing they want right now.
- **Arc:** where they start, and where they are by the end of each chapter they appear in.
- **First meeting:** the memory they tell the first time Nour approaches, through one object (see [first meetings](../story/chapters/ch1/first-meetings.md)); a scene item if it is written out.
- **Opinions:** one thing they disagree with Nour about.
- **How they speak:** a few words and one sample line, as a voice note. The lines the game says live only in `src/npcs/<id>/` (`dialogue/anyday.ts` for any day, `dialogue/moments.ts` for a moment of the story; see `templates/dialogue-set.md`).
- **What they carry or own:** objects that tell their story without saying it.
- **Look:** clothes, colours, one detail: the intent, built in `src/npcs/<id>/profile.ts`.
- **Where they are:** places (`P-` ids), standing or strolling, and what changes it by hour or step of the story (built in `src/npcs/<id>/schedule.ts`).
- **Relationships:** other characters (`C-` ids) and the history.
- **Pillar check:** how they act, choose or teach so Nour does not fix everything (pillar 2).
- **Never:** anything this character must not be made into.
- **Implementation:** `src/npcs/<id>/`: `profile.ts` (look, place), `schedule.ts`, and the words in `dialogue/` (`anyday.ts`, `moments.ts`). Fill in once built; `pnpm docs:check` requires the folder once the status is `built` or `shipped`.
