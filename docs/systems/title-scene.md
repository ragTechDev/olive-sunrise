---
id: S-title-scene
type: system
status: built
code: src/systems/title/
---

# System: Title scene

- **Owner:** design owner (layout, the sign), story owner (who stands in the gathering).
- **Player-facing goal (one sentence):** the game opens on Nour and her neighbours standing together at sunrise under a hand-made "Olive Sunrise" sign, and from there the player starts the game.
- **Pillars served:** 2 (the first picture is a gathering, not a lone hero: Nour stands among her family and neighbours); 3 (everyone stands upright and at ease in the morning light, in their everyday clothes; nothing of the war is shown); 5 (nothing on it can go wrong or be lost).
- **Rules:**
  - Only the plain address opens on the title scene. `?new`, `?slot=name` and `?stage=...` (dev) skip it and start as they always have (`src/start.ts`, [player choice](player-choice.md)). The game world is not made until the player leaves the title scene, so nothing plays or saves behind it.
  - **The picture** is pixel art drawn from what the game already has: Tent City's bare earth in the game's `ash` palette, a few of its tents behind (no tree: the `ash` palette keeps green for when the game brings it back, and the sign's olive sprigs carry it here), all in the low gold light of just after sunrise (the game's own sun and sky tint at 07:00), with soft shadows on the ground. It is a backdrop, not a place: nobody walks there.
  - **The gathering** (proposed; the story owner may change who stands there): nine people in two loose rows, all facing the player. Front row, left to right: Lina, Nour, Rana and Salma; back row: Yousef, her father, her mother, Huda and Amal. That is her family, the neighbour who gives her the map, the net-mender by the water, the teacher of the classroom tent and the student she meets at the yellow door: the people Chapter 1 is about. Nour is drawn with `playerLook()`, so the look the player chooses is the one in the picture. The page puts the auto save's choice in use before it draws (`choiceIn`, in `src/main.ts`), and her mother and Lina follow that choice's headscarf ([player choice](player-choice.md)), so the picture shows the household of the saved player: bareheaded beside a bareheaded one, Nour's covered household when there is no save or it cannot be read.
  - **They are lightly idle, not still:** each blinks now and then, never all at once, and Rana waves now and then (a safe, non-contact gesture). Nobody smiles or grins: smiles are kept for the moments of happiness in the story (writing rules).
  - **The sign** is page art, not a kit tile: the words "Olive Sunrise" in the theme's font (Macondo) on the game's paper sheet (`src/ui/paper.ts`), crumpled, outlined in pen and with olive sprigs in its corners, as if cut and lettered by hand. It is HTML, so it stays sharp at any zoom and a screen reader reads it as the page's heading. Its colours and font come only from `src/theme.ts`.
  - **Layout:** in a window about as wide as it is tall or taller (a desktop, a phone held upright), the sign is at the top, the gathering below the middle and the buttons just under its feet, near the centre (the code passes where the feet stand to the page as `--feet`). In a very wide, short window (a phone held sideways or an ultrawide screen: wider than 19 to 10) the sign and the buttons stand in a column just left of the gathering, level with the people, and the two together sit near the middle of the screen (`titleLayout` in `src/systems/title/rules.ts`; the column's width and gap are in `tuning.ts`). The picture fits the window as the game does (`fit` in `src/fit.ts`, the same whole-number zoom), and refits on a resize or a turn of the phone, with no bare strip of page; the sign and buttons are sized by that zoom.
  - **Buttons** (New game, Continue) and what they do: see [Title menu](#title-menu) below.
- **Inputs and actions used:** the arrows or WASD move between the buttons, Space, Z or Enter chooses, Esc or X goes back; a click or a tap on a button chooses it.
- **Data needed:** who stands where (`GATHERING` in `src/systems/title/rules.ts`), the spacing and the idle timings (`src/systems/title/tuning.ts`), the words (`src/systems/title/text.ts`), the backdrop map (`src/places/title/map.ts`).
- **Edge cases:** a window too small for the whole gathering keeps it centred, so the edge people are cut, never the sign or the buttons.
- **Definition of done:** the plain address shows the scene with the sign and the gathering, readable on an iPhone held either way and on a desktop; links still skip it.
- **Out of scope:** music and sound; settings, credits or language on the title scene; the customization screen (#51 to #53).

## Decisions to confirm

- **The sign is page art, not kit art.** The kit-first check: another game could want a title sign, but it would want its own words and look; what is reusable here (the paper sheet, the olive sprigs, the theme) is already in this game's `src/ui/`, and the pixel parts (the ground, the tents, the trees, the avatars, the shadows) are already in the kit. Nothing new goes to pixel-kit.
- **Who stands in the gathering** (above), for the story owner to accept or change.
- **Lightly idle** (blinks and a child's wave) rather than wholly still.

## Title menu

- **New game** is always offered. With no save it starts at once. With a save it first asks, on a paper sheet like the settings sheet's (`src/ui/SettingsSheet.ts`): "No" is under the cursor first; Yes erases the save and starts a new game; No (or Esc) returns to the title scene with the save kept.
- **Continue** is offered only when there is an auto save. It loads that save where it was kept. A save that cannot be read (damaged, or from a version the game no longer reads: `readableSave` in `src/world/save.ts`) still shows Continue; choosing it says so in a short line and leaves New game under the cursor, and Continue cannot be chosen again.
- The cursor starts on Continue when there is a save, otherwise on New game. Buttons that cannot be chosen are not offered (no save) or shown as unavailable (an unreadable one).
- **The hand-over to the customization screen:** New game, once allowed, opens the customization screen over the gathering (`fromTitle` in `src/new-game.ts`, with `CustomizeSheet` mounted by `src/main.ts`). Begin puts the choice in use, erases the save and starts the opening; Back shows the title scene again with the save, and its look and names, as they were.

## Build status
- [x] The backdrop, the gathering and the sign; the plain address opens on it, and it refits
- [x] New game and Continue, with a message for a save that cannot be read (`titleMenu`, `saveStatus`)
- [x] Asking before New game erases a save
