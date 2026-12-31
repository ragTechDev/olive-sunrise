---
id: S-player-choice
type: system
status: built
code: src/player/
---

# System: Player choice (who the player is: Nour or their own, their look, gender and name, and the camp's name)

- **Owner:** design owner (looks), story owner (names and defaults).
- **Player-facing goal (one sentence):** before the opening, the player plays as Nour or makes someone of their own (gender, look from the kit's own values, name) and names the tent city, and the story uses them from then on.
- **Pillars served:** 3 (whoever they are, they grew up on this street and go home to it; how they look and who they are is the player's to say, never a costume or a joke); 5 (nothing can go wrong: every field has a default).
- **Rules:**
  - **Nour or their own.** The screen opens on Nour: her look, a woman, with a note that she is inspired by one of the people who made the game, whose story it grew from. "Someone of my own" opens the tabs. Nour is the default, so a player who changes nothing plays her.
  - **Gender** is a woman (she/her), a man (he/him) or gender-fluid (they/them). It sets the words that stand for the player: `{they}`, `{them}`, `{their}`, `{theirs}`, `{themself}`, the same capitalised (`{They}`), `{child}` (daughter, son, child) and `{sibling}` (sister, brother, sibling), filled by `fill` in `src/story/tokens.ts` in the same pass as `{player}` and `{camp}`; the words are `PRONOUNS` in `src/player/text.ts`. Write a line so its verb does not change with them ("{They} brought us supper", never "{they} is"). Each gender also has a start look (`GENDER_START`): picking a gender moves to it only while the player has not changed the look, and keeps their skin and eyes.
  - **A look** is an `AvatarConfig` made from one value per control of the screen (`LOOK_CONTROLS` in `src/player/tuning.ts`), every value the kit's own ids and palette names. Nour's own pick (`DEFAULT_PICK`) makes exactly `NOUR_LOOK`. Only the `AvatarConfig` is kept; a look read back is made again from the controls (`pickOf`, then `lookOf`), so a typed colour, an image, a part no control offers or a value the kit does not have falls back to Nour's.
  - **The headscarf is a choice like any other**, and nothing on the screen or in the story ties it to faith: a family on this street may be Muslim or Christian, and the game says nothing of either. While the headscarf is on, the clothes keep to a modest range (`covered` on a control: long sleeves; a top to the hip or a tunic; a bottom to the ankle or the floor; a round, shirt, polo, buttoned, high or turtle neckline), and the hair is under it. With no headscarf every value the kit draws is the player's to choose. A value chosen without the scarf is kept while the scarf is on, and comes back when it is taken off.
  - **The family follows the headscarf.** The player's mother and Lina, who wear headscarves beside Nour, go without them beside a player of their own who has none (of any gender), so the player and the family read as one household. Bareheaded, each has hair of her own from the kit (the mother's to the shoulder, wavy and tied low to one side; Lina's loose past the shoulders and swept to one side: [mother](../characters/mother.md), [Lina](../characters/lina.md)) in the hair colour the player chose, which a shaved player's look still holds. Each takes only the natural colours she can have (`takes`, from `NATURAL_HAIR` in `src/npcs/family.ts`): the mother any natural one (black, brown, auburn, red, blonde, grey, white), Lina (a teenager) the same but grey and white. Beside any other colour (a dyed pink or blue) she keeps her own. Beside Nour, a player with a headscarf, or a save whose look cannot be read (so it loads as Nour), they keep their headscarves. Only the scarf and the hair change, never their clothes; the father and Rana never wear one and are left exactly as they are, their own hair colour too: only the mother and Lina follow the player's hair colour (#117), so beside, say, a blonde player the father and Rana keep their black hair. It follows the choice in use (`familyLook` in `src/npcs/family.ts`, read through `LOOK_OF` and each person's `look`), so the avatar and the dialogue portrait agree, and loading another save changes the family with it. Nothing is said about it: it is shown, not explained.
  - **Always dressed:** there is always a top and a bottom (no `none`); shoes may be left off.
  - A name is plain text: 1 to 16 letters (Latin or Arabic script), with spaces, apostrophes and hyphens between them. Nothing else is accepted, so a name can hold no token (`{player}`) or markup.
  - The defaults are "Nour" and "Tent City" (in the language in use). A choice left at its default is not stored, so the default follows the language.
  - The choice is kept in the save beside the story (`player`). A save without one, from before this, or with a part that is missing or not allowed, gets the default for that part and still loads.
  - Only the plain address opens on the title scene. `?new`, `?slot=name` and `?stage=...` (dev) skip it and start as they always have (`src/start.ts`), so stages, tests and shared links keep working.
  - Choices are made once, before the opening; they cannot change after the game has started.
- **Inputs and actions used:** the customization screen (below).
- **Data needed:** `PlayerChoice` (`look`, `gender`, `name`, `camp`) in `src/player/`; a gender left at a woman is not stored; the rules in `src/player/rules.ts`, the numbers in `src/player/tuning.ts`.
- **Edge cases:** a hand-edited save with a typed colour or a long name is cleaned to the defaults, not refused.
- **Definition of done:** the choice survives a reload, an old save opens with the defaults, and a bad one does not crash.
- **Out of scope:** the title scene; customizing neighbours (the family only follows the headscarf, never a choice of its own); changing the choice after the start; free-form colours or images; a body shape or facial hair (the kit has none: they would be a kit addition first); pronouns chosen apart from the gender.

## The customization screen (proposal, for the design owner to accept)

Opened by New game on the title scene, before the opening. It is `CustomizeSheet` in `src/ui/` (what it shows is `customizeView` in `src/ui/view.ts`, with no DOM; the words are `src/player/text.ts`), with `onConfirm(choice)` and `onBack()`, and `preview/customize.html` shows it on its own (`?grid` shows every value of every control and each gender's start, `?touch` zooms as a phone held sideways).

- **Layout:** one sheet of the game's paper, edged with olives. A title ("Who goes home", a working title for the story owner) and a line under it; a two-way switch, **Nour** or **Someone of my own**; the picture, drawn by the kit's own avatar renderer front and side in a fixed frame (33 by 26 pixels, the largest the kit draws), so long hair or a wide skirt does not move it; beside it, Nour's note, or the tabs **Body**, **Hair** and **Clothes** and the rows of the one chosen; under the picture, the names, each a field with its default in it; Back and Begin. Desktop and a phone held sideways put the picture and the names to the left, a phone held upright puts the picture above the rows and the names below them. The side panel keeps one size whatever the tab, and its rows scroll if they do not fit.
- **Rows:** a control that steps (skin, a style, a colour) has a label, an arrow either side (‹ ›, a thumb's size) and the value's name, with a dot per value (up to twelve) and the chosen one filled; the arrows go round at the ends. A length (hair, sleeves, top, bottom) is a **slider** from short to long, its value's name under it. Only the rows that change anything now are shown (no hair rows under the scarf, which says so instead; no bottom colour under a dress; no style for shaved hair). A row with one value open (long sleeves under the scarf) is shown greyed and cannot change.
- **States:** focus is a pen outline, and the row's label underlined; the chosen switch half and tab are warm paper outlined in the accent ink; Begin is the warm button; a field is outlined in brown, in focus in the accent ink. A wrong name turns its label and border red pen, with a short message under the field; the message follows the typing from then on and goes as soon as the name can be kept.
- **Names:** "Name" (default "Nour", shown only for someone of the player's own: Nour's name is the story's) and "The tent city" (default "Tent City"), in the language in use. What is typed is in the pixel font (`fontLabel`, VT323), as names are written on the map; VT323 is Latin only, so Arabic falls back to the system's face. Begin checks the fields shown: empty ("A name, please."), more than 16 letters ("At most 16 letters.") or a character a name may not hold ("Only letters, with spaces, apostrophes or hyphens between them."). While one is wrong, Begin keeps nothing, the look and the other field keep what they hold, and the keyboard goes to the first wrong field. A name left at its default is not stored. The words are `src/player/text.ts`, the limits `src/player/tuning.ts` (`NAME_MAX`, `NAME_PATTERN`) and the check `nameProblem` and `confirmChoice` in `src/player/rules.ts`.
- **A phone's keyboard:** the fields' type is never under 16px, so Safari does not zoom the page in; a capital starts each word, nothing is autocorrected or remembered, the text runs right to left when it is Arabic (`dir="auto"`), and return goes from one field to the next, then begins. A field takes up to twice the longest name, so a pasted long name shows the message rather than being cut short without a word.
- **The on-screen keyboard:** the page is pinned, so the browser cannot scroll a field into view. The sheet keeps to the part of the window the keyboard leaves (the kit's `watchVisibleArea`, read into `--area-top` and `--area-height` by `keyboardFit` in `src/ui/view.ts`): while the keyboard is open it sits at the top of what is left, never taller, and scrolls inside itself, so the field being typed in and its message show above the keyboard (`scrollToShow`, which leaves the sheet still while it already shows them, so it does not jump while typing). Pressing Begin while typing keeps the keyboard on the field; with a wrong name it stays on the first wrong field, scrolled into view with its message. Return in the last field begins, and Begin can be scrolled to in the sheet. When the keyboard closes (done, a tap outside a field, or turning the phone) the sheet goes back to its own layout and the page is scrolled back to its top. Only the sheet ever scrolls: the page lets a pan through only inside `[data-scrolls]` (`src/main.ts`), so a phone held sideways with both messages showing reaches Begin by scrolling the sheet.
- **Plain text:** a name goes in as a field's value and comes out as `textContent`, and `fill` replaces `{player}` and `{camp}` in one pass, so a name could never fill another token even if one got in.
- **Input:** mouse and touch press the switch, the tabs, the arrows and drag the sliders. On a keyboard, Tab goes through them; left and right change the switch, the tab or the row the focus is in (a slider moves by itself); up and down go from the switch to the tabs, the rows, the first field and the buttons; in a field the keys are the field's (the arrows move the caret, return moves on); Space or Enter presses what has the focus; Esc is Back. Every key stops at the screen, so the game behind never moves the player or takes a letter typed into a name.
- **Begin** checks the names, then puts the choice in use (`setPlayerChoice`) and hands it to `onConfirm`: Nour's look, or the player's own look, gender and name; and the tent city's name. **Back** hands nothing over and keeps no choice.
- **Colours and font** are the theme's only (`src/theme.ts`); the pixels of the picture are the kit's.

| Tab | Control | Values (kit) | Under a headscarf |
|---|---|---|---|
| Body | Gender | Woman (she/her), Man (he/him), Gender-fluid (they/them) | |
| Body | Skin, Eyes | the kit's `skinPalettes`, `eyePalettes` | |
| Hair | Headscarf | On, Off (`hairAccessory: headscarf`) | |
| Hair | Worn, Scarf colour | Tucked in, Thrown back; the clothes colours | only with the scarf |
| Hair | Length (slider) | Shaved to Long (`hairLength`) | under the scarf |
| Hair | Front, Back, Falls, Texture, Colour, Tie, Tie colour | `frontHairStyle`, `backHairStyle` (those the length allows), `hairDrape`, `hairTexture`, `hairPalettes`, a band, scrunchie or bow on tied hair | under the scarf |
| Clothes | Neckline | the kit's 19 `collars` | round, shirt, polo, buttoned, high, turtleneck |
| Clothes | Sleeves (slider) | None, Cap, Short, Long (with a neckline that has them) | long |
| Clothes | Top length (slider) | Cropped to Tunic | to the hip, tunic |
| Clothes | Top worn | Over, Tucked in, As one (a dress) (a top to the hip or longer) | |
| Clothes | Bottom, Skirt | Trousers, Skirt; Flowing, Pleated, Straight | |
| Clothes | Bottom length (slider) | Short to the floor | ankle, floor |
| Clothes | Top, Bottom, Shoe colour | the kit's 10 `clothesPalettes` (Olive, Teal, Grey, Blue, Brick, Rust, Ochre, Cream, Rose, Plum) | |
| Clothes | Shoes | Shoes, Sandals, Boots, Barefoot | |

Each gender's start: a woman is Nour; a man has short swept hair, no scarf, a blue shirt to the hip over grey trousers; gender-fluid has chin-length wavy hair with a fringe, no scarf, a teal buttoned tunic over grey trousers. Every value is in the kit already; nothing new was needed from pixel-kit.

## Build status
- [x] The choice is kept in the save, with defaults for old saves and bad parts
- [x] `{camp}` in the words: dialogue, the quest line and the map's label (`fill` in `src/story/tokens.ts`)
- [x] Links that say how to start skip the title scene (`startFrom`)
- [x] The title scene, with New game and Continue ([title scene](title-scene.md))
- [x] The customization screen's look: Nour or their own, tabs of the kit's values with sliders for lengths, the live picture, Begin and Back (`CustomizeSheet`, `preview/customize.html`)
- [x] Gender, and the words that follow it (`{they}`, `{their}`, `{child}`, `{sibling}`...)
- [x] The name fields on the customization screen, with their checks and messages
- [x] The name fields and Begin kept above a phone's on-screen keyboard (#118)
- [x] New game opening the customization screen (`fromTitle` in `src/new-game.ts`, called by `src/main.ts`)
- [x] The family follows the player's headscarf: the mother and Lina go bareheaded beside a bareheaded player, in their hair colour (#117)
