---
id: C-nour
type: character
status: approved
---

# Protagonist: Nour (working name)

Nour is inspired by one of the people who made this game, whose story it grew from. She is who the player is by default, and "Play as Nour" on the customization screen keeps her exactly as written here. The player may instead make someone of their own: a woman, a man or gender-fluid, with their own look, and the words follow them (`{they}`, `{their}`, `{child}`, `{sibling}`; see [player choice](../systems/player-choice.md)). This file describes Nour; the story around her is written to fit whoever the player chose, and says nothing of faith (a family on this street may be Muslim or Christian).

## Snapshot
- Age: late 20s. Software engineer, freelance and remote, with clients abroad.
- Home: the top floor of her family's building on [Street name], now partly damaged. She was displaced from it: for the last two to three years the family has lived in a tent in Tent City, and the old house is a ruin she is going back to.
- Personality: practical, warm and loving, gently humorous, stubborn about small routines (tea at the same hour, a notebook for everything). Can be impatient, and tends to try solving problems alone before asking.
- Skill: debugging. She sees systems as things you can fix one piece at a time. The game tests that instinct against problems that need people.

## History (keep light; reveal through objects and talk)
- Grew up on this street, and lived in the family house until the displacement. She has been in the camp only two to three years, so she knows its faces better than its people. Her mother taught her to graft cuttings from the old olive tree at the corner; she never paid much attention.
- Studied computer science, then took remote work, which got her through earlier hard years.
- Her workplace and favourite cafe are gone. Her laptop survived.
- Family: [decide: parents, siblings, who is here, who is elsewhere]. Handle absence with care, through a photograph, a voice message, or a chair at the table, never shown as spectacle.

## Relationships (existing before the game)
| Person | History with Nour | Friction |
|---|---|---|
| Brick maker (Abu Hani) | Made the bricks for her family's house years ago | Thinks her "efficiency" ignores craft |
| Student (Salma) | Nour's younger neighbour; used to borrow her books | Wants to move faster than Nour thinks is safe |
| Farmer (Um Khalil) | Her mother's friend; knows the grove | Doesn't think software helps trees, and says so |
| Day 2 neighbour | Known by sight; never close | Slowly becomes a regular at the hub |

## What she wants
- Surface want: reliable power and a quiet place to work.
- Deeper want: to stop feeling that she's waiting for life to resume, and to build something that lasts.
- What she needs to learn: the street's rebuilding is shared, and the people around her already hold knowledge she doesn't.

## Voice
In a conversation with a neighbour Nour never speaks in a dialogue box, as in most games: when she replies, a small mark shows over her head (question, exclamation, idea, love, sparkle eyes, sleepy, gloom), the box shuts for that beat and the talk moves on by itself after about a second (A moves it on sooner). Neighbours say the words; they answer what her mark shows. When she is alone she can think aloud in a box with her own face: finding her old house, reading her old book, the light going at seven. These are inner thoughts, short and warm, never a lecture to the player, and never inside a conversation with someone. She is the game's picture of dignity and hope, never sarcastic. Choices she makes are short labels of what she does, not speech.

In code: a beat of hers in a conversation is `{ speaker: "Nour", text: "", emote }` (`Talk` in `src/content/types.ts`); an inner thought is `{ speaker: "Nour", text: "…" }`, said when no one else is talking.