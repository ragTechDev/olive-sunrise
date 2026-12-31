// The player's family follows the player's headscarf (docs/systems/player-choice.md): the mother and Lina go bareheaded beside a player
// without one, with the player's hair colour, and keep theirs beside Nour or a covered player. Their clothes, the father and Rana never change.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { avatarPortrait, buildAvatar, hairPalettes } from "@ragtechdev/pixel-sprites";
import { LOOK_OF, PEOPLE } from "../src/npcs/index.ts";
import { familyLook, NATURAL_HAIR } from "../src/npcs/family.ts";
import { LINA_LOOK } from "../src/npcs/lina/profile.ts";
import { MOTHER_LOOK } from "../src/npcs/mother/profile.ts";
import { FATHER_LOOK } from "../src/npcs/father/profile.ts";
import { RANA_LOOK } from "../src/npcs/rana/profile.ts";
import { DEFAULT_PICK, confirmChoice, lookOf, NOUR_LOOK, playerLook, setPlayerChoice } from "../src/player/index.ts";
import { portraitOf } from "../src/ui/portraits.ts";
import { VIEW, createWorld } from "../src/world/index.ts";
import { createRuntime } from "../src/world/runtime.ts";
import { here } from "../src/world/rooms.ts";
import { lookOf as drawnLook } from "../src/world/people.ts";

const COVERED = { mother: { ...MOTHER_LOOK, bodyPose: "sitFloor", legs: "crossed" }, lina: LINA_LOOK };
const SCARF = ["hairAccessory", "headscarfStyle", "hairAccessoryColor"];
const HAIR = ["hairColor", "frontHairStyle", "hairLength", "backHairStyle", "hairDrape", "hairTexture"];
const paint = (r) => [...r.px].map((i) => r.colors[i]).join();
const without = (look, keys) => Object.fromEntries(Object.entries(look).filter(([k, v]) => !keys.includes(k) && v !== undefined));
const def = (id) => PEOPLE.find((p) => p.id === id);

/** What the player confirms on the customization screen, as the screen hands it over. */
const confirm = (look) => {
    const done = confirmChoice({ look, gender: "woman" }, { name: "Maya", camp: "Sea Camp" }, { name: "Nour", camp: "Camp" });
    assert.ok(done.ok);
    setPlayerChoice(done.choice);
};
const bare = (pick = {}) => lookOf({ ...DEFAULT_PICK, scarf: "off", ...pick });

/** How each is drawn in the family tent as the opening starts. */
const inTent = () => {
    const rt = createRuntime(VIEW);
    assert.equal(rt.place, "tent");
    return Object.fromEntries(here(rt).map((m) => [m.def.id, drawnLook(rt, m)]));
};

const stage = (player) => {
    const save = JSON.parse(readFileSync(new URL("../dev/stages/ch1/camp.json", import.meta.url), "utf8"));
    if (player === undefined) delete save.player;
    else save.player = player;
    return JSON.stringify(save);
};

test("beside a player of their own without a headscarf, the mother and Lina go bareheaded, in the hair colour the player chose", () => {
    try {
        confirm(bare({ hairColor: "auburn" }));
        const tent = inTent();
        for (const id of ["mother", "lina"]) {
            for (const look of [LOOK_OF[id], def(id).look, tent[id]]) {
                assert.notEqual(look.hairAccessory, "headscarf", `${id} has no headscarf`);
                assert.equal(look.headscarfStyle, undefined);
                assert.equal(look.hairColor, "auburn", `${id}'s hair is the player's colour`);
            }
            assert.notEqual(paint(buildAvatar(LOOK_OF[id])), paint(buildAvatar(COVERED[id])), `${id} is drawn differently`);
        }
        assert.notDeepEqual(
            { ...LOOK_OF.mother, hairColor: undefined },
            { ...LOOK_OF.lina, hairColor: undefined },
            "they have hair of their own"
        );
    } finally {
        setPlayerChoice();
    }
});

test("beside Nour, or a player of their own with a headscarf, the mother and Lina wear theirs as before", () => {
    try {
        for (const look of [NOUR_LOOK, lookOf({ ...DEFAULT_PICK, hairColor: "red", accessoryColor: "blue" })]) {
            confirm(look);
            const tent = inTent();
            for (const id of ["mother", "lina"]) {
                assert.deepEqual(LOOK_OF[id], COVERED[id]);
                assert.equal(tent[id].hairAccessory, "headscarf");
            }
        }
        setPlayerChoice();
        assert.deepEqual(LOOK_OF.mother, COVERED.mother);
        assert.deepEqual(LOOK_OF.lina, COVERED.lina);
    } finally {
        setPlayerChoice();
    }
});

test("only the headscarf and the hair change: the family's clothes stay the same for any player", () => {
    try {
        for (const look of [
            NOUR_LOOK,
            bare(),
            bare({ hairLength: "bald", hairColor: "white" }),
            bare({ hairColor: "blonde", tie: "bow" })
        ]) {
            confirm(look);
            for (const id of ["mother", "lina"])
                assert.deepEqual(without(LOOK_OF[id], [...SCARF, ...HAIR]), without(COVERED[id], [...SCARF, ...HAIR]), id);
        }
    } finally {
        setPlayerChoice();
    }
});

test("a save whose player look cannot be read loads as Nour, and the family keeps their headscarves", () => {
    try {
        for (const player of [undefined, "junk", { look: "a picture" }, { look: 42, name: "Maya" }]) {
            confirm(bare({ hairColor: "blonde" }));
            const w = createWorld();
            assert.equal(w.load(stage(player)), true);
            assert.equal(playerLook().hairAccessory, "headscarf", "she loads as Nour");
            assert.deepEqual(LOOK_OF.mother, COVERED.mother);
            assert.deepEqual(LOOK_OF.lina, COVERED.lina);
        }
    } finally {
        setPlayerChoice();
    }
});

test("each save shows its own family: loading one save and then another, with no reload", () => {
    try {
        const w = createWorld();
        assert.equal(w.load(stage({ look: bare({ hairColor: "grey" }) })), true);
        assert.equal(LOOK_OF.mother.hairColor, "grey");
        assert.notEqual(LOOK_OF.lina.hairAccessory, "headscarf");
        assert.equal(w.load(stage({ look: NOUR_LOOK })), true);
        assert.deepEqual(LOOK_OF.mother, COVERED.mother);
        assert.deepEqual(LOOK_OF.lina, COVERED.lina);
        assert.equal(w.load(stage({ look: bare({ hairColor: "red" }) })), true);
        assert.equal(def("mother").look.hairColor, "red");
        assert.equal(def("lina").look.hairColor, "red");
    } finally {
        setPlayerChoice();
    }
});

test("a shaved player still gives the family the hair colour the player's character has set", () => {
    try {
        confirm(bare({ hairLength: "bald", hairColor: "blonde" }));
        assert.equal(playerLook().hairLength, "bald");
        assert.equal(playerLook().hairColor, "blonde");
        for (const id of ["mother", "lina"]) {
            assert.notEqual(LOOK_OF[id].hairLength, "bald", `${id}'s hair shows`);
            assert.equal(LOOK_OF[id].hairColor, "blonde");
        }
    } finally {
        setPlayerChoice();
    }
});

test("the dialogue portrait of the mother and Lina shows the same uncovered hair as the avatar in the tent", () => {
    try {
        const covered = { mother: paint(portraitOf("mother")), lina: paint(portraitOf("lina")) };
        confirm(bare({ hairColor: "auburn" }));
        const tent = inTent();
        for (const id of ["mother", "lina"]) {
            const standing = { ...tent[id], bodyPose: "stand", legs: undefined, lieSide: undefined };
            const { armPose, eyePose, mouthPose, emote, ...look } = standing;
            assert.equal(paint(portraitOf(id)), paint(avatarPortrait(look)), `${id}'s portrait is her look in the tent`);
            assert.notEqual(paint(portraitOf(id)), covered[id], `${id}'s portrait has changed`);
        }
        setPlayerChoice();
        assert.equal(paint(portraitOf("mother")), covered.mother, "and back beside Nour");
    } finally {
        setPlayerChoice();
    }
});

test("the father and Rana, who never wear a headscarf, look the same for any player", () => {
    try {
        for (const look of [NOUR_LOOK, bare({ hairColor: "auburn" }), bare({ hairLength: "bald" })]) {
            confirm(look);
            assert.deepEqual(LOOK_OF.father, FATHER_LOOK);
            assert.deepEqual(LOOK_OF.sister, { ...RANA_LOOK, bodyPose: "sitFloor", legs: "crossed" });
        }
    } finally {
        setPlayerChoice();
    }
});

test("each family member takes only natural hair colours she can have: Lina, a teenager, no grey or white; a dyed colour keeps their own", () => {
    try {
        for (const colour of ["black", "brown", "auburn", "red", "blonde"]) {
            confirm(bare({ hairColor: colour }));
            assert.equal(LOOK_OF.mother.hairColor, colour, `the mother takes ${colour}`);
            assert.equal(LOOK_OF.lina.hairColor, colour, `Lina takes ${colour}`);
        }
        for (const colour of ["grey", "white"]) {
            confirm(bare({ hairColor: colour }));
            assert.equal(LOOK_OF.mother.hairColor, colour, `the mother takes ${colour}`);
            assert.equal(LOOK_OF.lina.hairColor, LINA_LOOK.hairColor, `Lina keeps her own beside ${colour}`);
            assert.notEqual(LOOK_OF.lina.hairAccessory, "headscarf", "and still goes bareheaded");
        }
        for (const colour of ["pink", "blue"]) {
            confirm(bare({ hairColor: colour }));
            assert.equal(LOOK_OF.mother.hairColor, MOTHER_LOOK.hairColor, `the mother keeps her own beside ${colour}`);
            assert.equal(LOOK_OF.lina.hairColor, LINA_LOOK.hairColor, `Lina keeps her own beside ${colour}`);
            for (const id of ["mother", "lina"]) assert.notEqual(LOOK_OF[id].hairAccessory, "headscarf");
        }
        const kit = Object.keys(hairPalettes);
        for (const colour of NATURAL_HAIR) assert.ok(kit.includes(colour), `${colour} is the kit's own`);
    } finally {
        setPlayerChoice();
    }
});

test("the mother's hair tie shows from the front, the back and the sides, and in her portrait", () => {
    try {
        confirm(bare());
        for (const headOrientation of ["front", "back", "left", "right"]) {
            const look = { ...LOOK_OF.mother, bodyPose: "stand", legs: undefined, headOrientation };
            assert.notEqual(paint(buildAvatar(look)), paint(buildAvatar({ ...look, hairAccessory: "none" })), headOrientation);
        }
        const standing = { ...LOOK_OF.mother, bodyPose: "stand", legs: undefined };
        assert.notEqual(paint(avatarPortrait(standing)), paint(avatarPortrait({ ...standing, hairAccessory: "none" })), "portrait");
    } finally {
        setPlayerChoice();
    }
});

test("the covered look's own hair fields never show through the family's hair, and only a real tie takes the scarf's colour", () => {
    const covered = {
        ...MOTHER_LOOK,
        hairLength: "midBack",
        hairDrape: "overShoulder",
        frontHairStyle: "bangs",
        backHairStyle: "highPigtails",
        hairTexture: "coiled"
    };
    const player = bare({ hairColor: "brown" });
    const loose = familyLook(covered, { hairLength: "chin", backHairStyle: "looseBlunt", hairAccessory: "none" }, player);
    assert.equal(loose.hairLength, "chin");
    assert.equal(loose.backHairStyle, "looseBlunt");
    for (const field of ["hairDrape", "frontHairStyle", "hairTexture", "headscarfStyle", "hairAccessoryColor"])
        assert.equal(loose[field], undefined, `${field} is not the covered look's`);
    assert.equal(loose.hairAccessory, "none");
    const bare_ = familyLook(covered, { hairLength: "chin" }, player);
    assert.equal(bare_.hairAccessory, undefined, "no scarf is left on");
    assert.equal(bare_.hairAccessoryColor, undefined);
    const tied = familyLook(covered, { hairLength: "shoulder", backHairStyle: "lowPonytailRight", hairAccessory: "bow" }, player);
    assert.equal(tied.hairAccessoryColor, MOTHER_LOOK.hairAccessoryColor, "a tie takes the scarf's colour");
    assert.deepEqual(without(tied, [...SCARF, ...HAIR]), without(covered, [...SCARF, ...HAIR]), "the clothes stay");
});

test("a portrait is kept only for the speaker's last look, so changing looks does not pile up old ones", () => {
    try {
        confirm(bare({ hairColor: "auburn" }));
        const first = portraitOf("mother");
        assert.equal(portraitOf("mother"), first, "the same look gives the portrait already made");
        confirm(NOUR_LOOK);
        const covered = portraitOf("mother");
        assert.notEqual(covered, first);
        confirm(bare({ hairColor: "auburn" }));
        const again = portraitOf("mother");
        assert.notEqual(again, first, "the first was let go when the look changed, and is made anew");
        assert.equal(paint(again), paint(first), "the same picture");
        assert.equal(portraitOf("nobody"), undefined, "a voice with no look has none");
    } finally {
        setPlayerChoice();
    }
});

test("the title scene's gathering shows the household of the auto save's player, as the page reads it before drawing", async () => {
    const { choiceIn } = await import("../src/saves.ts");
    const { GATHERING } = await import("../src/systems/title/rules.ts");
    const kept = new Map();
    const storage = { getItem: (k) => kept.get(k) ?? null };
    try {
        kept.set("olive-sunrise:save:auto", stage({ look: bare({ hairColor: "auburn" }) }));
        // What `src/main.ts` does before the title scene is drawn.
        setPlayerChoice(choiceIn(storage));
        const ids = GATHERING.map((p) => p.id);
        for (const id of ["mother", "lina"]) {
            assert.ok(ids.includes(id), `${id} is in the gathering`);
            assert.notEqual(LOOK_OF[id].hairAccessory, "headscarf", `${id} is bareheaded beside the saved player`);
            assert.equal(LOOK_OF[id].hairColor, "auburn");
        }
        kept.clear();
        setPlayerChoice(choiceIn(storage));
        assert.deepEqual(LOOK_OF.mother, COVERED.mother, "with no save, Nour's household");
    } finally {
        setPlayerChoice();
    }
});
