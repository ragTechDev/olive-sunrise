# Story

The whole story is told in chapters. Each chapter is a vertical slice that can be played on its own, and has its own folder.

```
story/
  arc.md                 the overall shape, in a page
  motifs.md              things that recur: the olive tree, the laptop, tea
  chapters/chN/
    README.md            the chapter (docs/templates/chapter.md)
    <arc>.md             an arc: a chain of quests with a milestone that closes it
    scenes/              one file per scene
    quests/              one file per quest
    events/              one file per event (heart events, cutscenes)
    scheduled/           one file per thing the calendar or weather triggers
```

## How story is organised

The player decides the pace, so story is not filed by day. Following Harvest Moon, Stardew Valley and Littlewood, it is made of five kinds of thing, each with a trigger and not a date:

| Kind | What it is | Example |
|---|---|---|
| Quest | A chain of steps with prerequisites and a reward | the kettle favour, the map |
| Event | A scene that fires once when its conditions hold: who, hearts, place, time of day, flags | Mazen teaches her to read a battery |
| Scheduled | Tied to the clock or the weather, and repeats | the shelter's give-out, rain |
| Milestone | A condition that closes an arc and opens the next | she holds the map and reaches her house |
| Dialogue set | What someone says, chosen by conditions | Huda before and after the favours |

An **arc** groups quests, events and milestones. A chapter is made of arcs, and ends when its milestone is met, however many days that takes. A day is only the clock: it sets the light and the hour. Only scheduled items refer to it. Pacing notes such as "about a day" are guidance for authors and never a gate.

The overall arc is not decided yet. Chapter 1 is the five-day demo. Further chapters are added as they are planned: start from an idea in `docs/ideas/`, then write the chapter file, then the days, scenes and quests it needs.
