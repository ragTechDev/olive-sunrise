---
id: S-player-choice
type: system
status: specced
code: src/player/
---

# System: Player choice (Nour's look, her name and the camp's name)

- **Owner:** design owner (looks), story owner (names and defaults).
- **Player-facing goal (one sentence):** before the opening, the player chooses Nour's look from fixed options, her name and the tent city's name, and the story uses them from then on.
- **Pillars served:** 3 (she stays a woman who grew up on this street, in modest everyday clothes; only the look and the names change); 5 (nothing can go wrong: every field has a default).
- **Rules:**
  - A look is an `AvatarConfig`, and only the fixed options in `src/player/tuning.ts` (`LOOK_ROWS`) are allowed: a short list of options for each row of the screen, each option setting one or more of the kit's own parts and palette names. The first option of every row is today's Nour, so the default look is exactly her. Only the `AvatarConfig` is kept; a look read back is made again from the options (`pickOf`, then `lookOf`), so a typed colour, a part no row offers or half an outfit falls back to the default.
  - A name is plain text: 1 to 16 letters (Latin or Arabic script), with spaces, apostrophes and hyphens between them. Nothing else is accepted, so a name can hold no token (`{player}`) or markup.
  - The defaults are "Nour" and "Tent City" (in the language in use). A choice left at its default is not stored, so the default follows the language.
  - The choice is kept in the save beside the story (`player`). A save without one, from before this, or with a part that is missing or not allowed, gets the default for that part and still loads.
  - Only the plain address opens on the title scene. `?new`, `?slot=name` and `?stage=...` (dev) skip it and start as they always have (`src/start.ts`), so stages, tests and shared links keep working.
  - Choices are made once, before the opening; they cannot change after the game has started.
- **Inputs and actions used:** the customization screen (below).
- **Data needed:** `PlayerChoice` (`look`, `name`, `camp`) in `src/player/`; the rules in `src/player/rules.ts`, the numbers in `src/player/tuning.ts`.
- **Edge cases:** a hand-edited save with a typed colour or a long name is cleaned to the defaults, not refused.
- **Definition of done:** the choice survives a reload, an old save opens with the defaults, and a bad one does not crash.
- **Out of scope:** the title scene; customizing neighbours; changing the choice after the start; hair colour and style (under the scarf); free-form colours or images.

## The customization screen (proposal, for the design owner to accept)

Opened by New game on the title scene, before the opening. It is `CustomizeSheet` in `src/ui/` (what it shows is `customizeView` in `src/ui/view.ts`, with no DOM; the words are `src/player/text.ts`), with `onConfirm(choice)` and `onBack()`, and `preview/customize.html` shows it on its own (`?grid` shows every option on her, `?touch` zooms as a phone held sideways).

- **Layout:** one sheet of the game's paper, edged with olives. A title ("Before she goes home") and a line saying she may begin as she is; Nour drawn by the kit's own avatar renderer, front and side, in a fixed frame so a wider scarf or skirt does not move her; one row per part of her look; her name and the tent city's name, each a field with its default in it; Back and Begin. Desktop and a phone held sideways put the picture and the names to the left of the rows, a phone held upright puts the picture above the rows and the names below them. The sheet's unit is a game pixel at the page's zoom, never more than a hundredth of the window's short side, so it fits a phone held either way.
- **Rows:** a label, an arrow either side (‹ ›, a thumb's size) and the option's name, with a dot per option and the chosen one filled (the selected state). The arrows go round at the ends. A row that changes nothing with the rest of the pick says "Not worn" in grey italic (trousers under a long dress).
- **States:** focus is the arrow outlined in pen on warm paper, and the row's label underlined, or a field outlined in brown; the selected option is its name and the filled dot; Begin is the warm button. A wrong name turns its label and border red pen, with a short message under the field; the message follows the typing from then on and goes as soon as the name can be kept.
- **Names:** "Her name" (default "Nour") and "The tent city" (default "Tent City"), in the language in use. Begin checks both: empty ("A name, please."), more than 16 letters ("At most 16 letters.") or a character a name may not hold ("Only letters, with spaces, apostrophes or hyphens between them."). While either is wrong, Begin keeps nothing, the look and the other field keep what they hold, and the keyboard goes to the first wrong field. A name left at its default is not stored. The words are `src/player/text.ts`, the limits `src/player/tuning.ts` (`NAME_MAX`, `NAME_PATTERN`) and the check `nameProblem` and `confirmChoice` in `src/player/rules.ts`.
- **A phone's keyboard:** the fields' type is never under 16px, so Safari does not zoom the page in; a capital starts each word, nothing is autocorrected or remembered, the text runs right to left when it is Arabic (`dir="auto"`), and return goes from the first field to the second, then begins. A field takes up to twice the longest name, so a pasted long name shows the message rather than being cut short without a word.
- **Plain text:** a name goes in as a field's value and comes out as `textContent`, and `fill` replaces `{player}` and `{camp}` in one pass, so a name could never fill another token even if one got in.
- **Input:** mouse and touch press the arrows and buttons. On a keyboard, Tab goes through them, up and down move between rows (down from the last goes to the first field), left and right change the row the focus is in, Space or Enter presses what has the focus, and Esc is Back. In a field the keys are the field's (the arrows move the caret). Every key stops at the screen, so the game behind never moves Nour or takes a letter typed into a name.
- **Begin** puts the choice in use (`setPlayerChoice`) and hands it to `onConfirm`; **Back** hands nothing over and keeps no choice.
- **Colours and font** are the theme's only (`src/theme.ts`); the pixels of her picture are the kit's.

| Row | Options (first is the default) | Kit parts it sets |
|---|---|---|
| Skin | Tan, Fair, Light, Medium, Brown, Deep | `skinTone` |
| Eyes | Dark, Brown, Hazel, Green | `eyeColor` |
| Headscarf | Tucked in, Thrown back | `headscarfStyle` |
| Scarf colour | Teal, Olive, Grey, Cream, Brick, Ochre, Blue | `hairAccessoryColor` |
| Clothes | Tunic and trousers, Long dress | `tuck`, `bottomStyle`, `skirtShape`, `bottomLength` (a dress is the kit's `onePiece` with a flowing ankle skirt) |
| Colour | Olive, Teal, Grey, Blue, Brick, Rust, Ochre, Cream | `topColor` (the tunic, or the whole dress) |
| Trousers | Grey, Olive, Blue, Cream, Brick | `bottomColor` (only with the tunic) |
| Shoes | Shoes, Sandals, Boots | `shoeStyle` |

The colours are the kit's `clothesPalettes`, named in plain words (`green` is "Olive", `red` "Brick", `orange` "Rust", `yellow` "Ochre", `white` "Cream"); pink and purple are left out to keep the clothes earthy. Long sleeves, the headscarf, the tunic length and grey shoes are fixed. Every option is in the kit already; nothing new was needed from pixel-kit.

## Build status
- [x] The choice is kept in the save, with defaults for old saves and bad parts
- [x] `{camp}` in the words: dialogue, the quest line and the map's label (`fill` in `src/story/tokens.ts`)
- [x] Links that say how to start skip the title scene (`startFrom`)
- [x] The customization screen's look: the fixed options, the live picture, Begin and Back (`CustomizeSheet`, `preview/customize.html`)
- [x] The name fields on the customization screen, with their checks and messages
- [ ] The title scene, and New game opening the customization screen
