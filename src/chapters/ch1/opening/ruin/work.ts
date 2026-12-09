// Clearing a pile of rubble: she works at it, the pile shrinks piece by piece, and what is left goes to the neat heap by her house. The story
// keeps what it is worth (`story.rubble`); this keeps the picture of it.
import { editMap, TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { HEAP, isHerPile, isHomePile } from "../../../../places/index.ts";
import { WORK_SECONDS } from "../../../../world/constants.ts";
import { heroOpen, setMap } from "../../../../world/rooms.ts";
import type { Runtime } from "../../../../world/runtime.ts";

/** A pile shows ten pieces when whole. */
const PIECES = 10;

/** She begins to work at the pile whose top-left tile is here. */
export const startWork = (rt: Runtime, x: number, y: number, mine: boolean) => {
    rt.work = { x, y, mine, left: WORK_SECONDS, shown: PIECES };
};

/** Each frame she works: the pile loses pieces as time goes by; at the end it is gone and one piece joins the heap. */
export const working = (rt: Runtime, dt: number) => {
    const work = rt.work;
    if (!work) return;
    rt.hero.step(dt, null, (box) => heroOpen(rt, box));
    work.left -= dt;
    // The day goes while she works.
    rt.story.workTime(dt / WORK_SECONDS);
    const { map } = rt;
    if (work.left > 0) {
        const shown = Math.max(1, Math.ceil((PIECES * work.left) / WORK_SECONDS));
        if (shown !== work.shown) {
            work.shown = shown;
            setMap(
                rt,
                editMap(map, {
                    remove: [{ id: "rock_pile", x: work.x, y: work.y }],
                    add: [{ id: "rock_pile", x: work.x, y: work.y, count: shown }]
                })
            );
        }
        return;
    }
    const heap = map.objects.find((o) => o.id === "rock_heap" && o.x === HEAP.x && o.y === HEAP.y);
    setMap(
        rt,
        editMap(map, {
            remove: [{ id: "rock_pile", x: work.x, y: work.y }, ...(heap ? [{ id: "rock_heap" as const, x: HEAP.x, y: HEAP.y }] : [])],
            add: work.mine && rt.place === "house" ? [{ id: "rock_heap", x: HEAP.x, y: HEAP.y, count: (heap?.count ?? 0) + 1 }] : []
        })
    );
    rt.work = undefined;
    // A neighbour's pile costs her strength and nothing else.
    if (!isHerPile(work.x, work.y) && !isHomePile(work.x, work.y)) rt.story.practise();
    else rt.story.rubble({ x: work.x, y: work.y });
};

/** Where the middle of a pile is, in pixels: where the book flies up from. */
export const pileCentre = (x: number, y: number) => ({ x: x * TILE_SIZE + TILE_SIZE, y: y * TILE_SIZE + TILE_SIZE });
