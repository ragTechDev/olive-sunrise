---
id: S-relationships
type: system
status: built
code: src/systems/relationships/
---

# System: Relationships (hearts)

> Co-created with the team; numbers are working numbers to tune in play.

- **Where:** the rules in `src/systems/relationships/rules.ts`; the words are in `text.ts` beside it and in each person's `src/npcs/<id>/dialogue/`.
- **Player-facing goal (one sentence):** Neighbours come to trust Nour as she helps and listens, and the people she trusts most open doors: special events that give her an item or a skill.
- **Pillars served:** 2 (a neighbour acts, chooses or teaches in every favour and event); 5 (hearts only rise: no decay, no penalty, no neighbour harmed by a mistake); 1 (a heart fills beside their portrait when trust grows).
- **Rules:**
  - Key neighbours have hearts: Huda, Yousef, Mazen, Maryam, Salma and Amal to start; the list grows with the cast.
  - A neighbour has points; hearts are `floor(points / 3)`, five at most. Everyone but her family has a heart: any first chat of a day with anyone is a third, and a favour done fills the heart to exactly one (what a chat gave is counted, so nothing is added twice). A heart is slow to win: three points fill one, a first chat is one point (a third of a heart) and a favour is three (a full heart).
  - Points come from: a favour done for them (+4, a whole heart; +6 for one that helps the whole camp, like the solar station), the first chat with them each day (+1, a sliver at the tip of the heart, so frequent conversations fill hearts over the days), a fair trade (+1, built) or a gift (+1, later).
  - Hearts never fall and nothing Nour does takes them away.
  - A **heart event** is a short scripted scene tied to a neighbour and a number of hearts. It happens once, the next time Nour speaks to that neighbour after its hour, so it is never missed, only waited for, and ends with a reward and a notebook page: an item, a skill, or an unlocked place or route.
  - Day 1 has one event: Mazen at half a heart (two points), from 16:00: Nour does no favour for Mazen or Sami, she only talks with them (and carries Sami's battery for him), so Mazen begins with a third-filled heart from the first chat; Sami, whose battery she carried for him, has a full one; Mazen's sale of copper adds the second point (he teaches her to read a battery; she gets copper wire and the skill `read-battery`). Missing it only delays it to another day.
  - Hearts are not on the HUD. Beside each neighbour's dialogue portrait, to the right, is a row of hearts that grows: the first conversation shows one empty heart; each time a heart fills another empty one is added after it (the one filling shows part full from the bottom up), up to five. Two points fill a heart. The family have none.
- **Inputs and actions used:** A to talk; favours and gifts; the clock (events wait for a fitting hour).
- **Data needed:** `hearts` (points by neighbour), `eventsDone`, `skills`, `items` in the story state.
- **Edge cases:** talking to everyone in any order must work; an event never fires mid-dialogue; missing an event's hour only delays it.
- **Definition of done:** a full Day 1 run earns hearts from favours, shows them, and fires Mazen's event once at dusk.
- **Out of scope:** gifts and tastes, romance, hearts for every neighbour, a hearts screen with all of them.

## Assets and engine actions needed
Icons `heart` and `heart_empty` exist in pixel-sprites. No engine change.
