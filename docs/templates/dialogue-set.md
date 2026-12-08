---
id: CH1-D2-T00
type: dialogue-set
status: idea
chapter: CH1
day: 0
---

# Talk: [who, and when]

> Copy to `docs/story/chapters/ch<N>/<arc>-talk.md`, then write the same lines in `src/npcs/<id>/dialogue/moments.ts` (the words) with the condition in `when`. Fill in `id` (`CH1-D2-T01`). This is for what people say when Nour walks up and speaks to them, not for a scripted scene (use `scene.md`).

- **Who** (`C-` id):
- **When it applies:** chapter, phase, hearts, hour or story state (for example "while the give-out is open" is `state: ["aid-open"]`; a day number only for what the calendar schedules). Leave a part out and it applies to any.
- **Priority:** only if it must be heard before a more specific set (`priority` in `moments.ts`).
- **What has just happened that they know about:**
- **What they want Nour to do or know,** if anything (a hint, a gossip trail, an offer). Never a lecture (pillar 4).
- **Lines, in the order they are said** (short; they repeat in turn; write `{player}` where they say her name):
  1.
  2.
- **Pillar check:** a neighbour acts, chooses or teaches (pillar 2).

## What they say on any day
Lines that fit every day go in the character's `src/npcs/<id>/dialogue/anyday.ts`, not here. Write them in the character's file under "How they speak".
