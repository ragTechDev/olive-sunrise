// Every place in the game, one folder each, matching `docs/world/places/`: the camp, the old house's yard, the two tents and the map Huda
// gives.
export type { PlaceId } from "./types.ts";
export { THEME } from "./theme.ts";
export { ROOM, ROOM_ENTRY, TENT_START } from "./tent-room.ts";
export { campLandRows, campRows, campWalkRows, camp } from "./camp/map.ts";
export { TENTS } from "./camp/tents.ts";
export { AID } from "./camp/aid.ts";
export { CAMP_SPAWN, DOORS } from "./camp/doors.ts";
export { courtyardRows, courtyard } from "./house-yard/map.ts";
export {
    DOOR_PILE,
    DOOR_STEP,
    FRONT_PILES,
    HEAP,
    HOME_DOOR,
    HER_PILES,
    HOME,
    HOUSES,
    PILES,
    SALMA_DOOR,
    YARD_SPAWN,
    houseAt,
    isHerPile
} from "./house-yard/spots.ts";
export { ruinedHome, homeRows } from "./ruined-home/map.ts";
export { HOME_ENTRY, HOME_PILES, HOME_SIZE, isHomePile } from "./ruined-home/spots.ts";
export { tentInterior } from "./family-tent/map.ts";
export { BED, NOUR_BED, FATHER_PATH, FATHER_STARTS } from "./family-tent/spots.ts";
export { blueInterior } from "./huda-tent/map.ts";
export { COPY_SEAT_DROP, COPY_SEATS, COPY_WAY } from "./huda-tent/spots.ts";
export { medicalInterior } from "./medical-tent/map.ts";
export { COT_WAKE, STAFF } from "./medical-tent/spots.ts";
export { schoolInterior } from "./school/map.ts";
export { TEACHER } from "./school/spots.ts";
export { CARDBOARD, CARDBOARD_NEEDED } from "./camp/cardboard.ts";
export {
    MAP_AREAS,
    MAP_NODES,
    MAP_TILE,
    PIERS,
    MAP_ROUTES,
    ROOTS,
    WORLD,
    baseMap,
    coastBlock,
    GROUND_RANKS,
    groundLook,
    coastX,
    inStream,
    isSea,
    laySea,
    nextPlace,
    TRAVEL,
    type Travel,
    reachable,
    routePath,
    seaMap,
    routeOpen,
    type Block,
    type MapArea,
    type MapNode,
    type MapRoute,
    type NodeId,
    type Unlock
} from "./world-map/map.ts";
export { TITLE_SPOT, titleBackdrop, titleRows } from "./title/map.ts";
