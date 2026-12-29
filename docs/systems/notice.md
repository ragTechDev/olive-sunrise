---
id: S-notice
type: system
status: built
code: src/ui/NoticeModal.ts
---

# System: Notice (receiving an item, unlocking an achievement)

- **Where:** `NoticeModal` in `src/ui/`; the state and `closeNotice` in the story (`src/story/context.ts`); words in the `text.ts` of whatever step shows one.
- **Player-facing goal (one sentence):** when Nour is given something that matters, or an achievement is unlocked, a small card in the middle of the screen says so, so the player notices it.
- **Pillars served:** 1 (the thing is shown, not only counted); 4 (a plain line, no lecture); 5 (nothing is lost or timed: it waits until the player moves it on).
- **Rules:**
  - A notice is a card on the same paper as the dialogue box, in the middle of the screen, with a picture (an item or an icon), a title and an optional line. It has no speaker and no portrait.
  - The game waits while it is open. A, B, a click or a tap closes it, and what the story was going to do next then runs.
  - One at a time: a notice asked for while another is open waits for it.
  - Nothing saves while one is open.
- **Used by:** receiving the map (`Q-map`). Later: other items and achievements.
- **Words:** a `Notice` (`src/content/types.ts`): `title`, optional `text`, optional `icon`.
- **Definition of done:** the map notice shows over the middle of the screen, closes with keyboard and touch, and the story goes on.
- **Out of scope:** an achievements list or screen; sound.
