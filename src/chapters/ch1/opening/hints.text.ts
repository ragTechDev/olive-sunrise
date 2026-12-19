// Words only: how to do what the quest line asks, shown in turn with it once Nour is on her mission. Keys on a keyboard, buttons on a touch screen.
import type { ByInput, Message } from "../../../content/types.ts";

export const HINT_ASK: ByInput = {
    touch: "Use the pad to walk. Stand beside a neighbour and press A to speak.",
    keys: "Walk with the arrow keys or WASD. Stand beside a neighbour and press Space to speak."
};

export const HINT_KETTLE: ByInput = {
    touch: "Walk to Yousef and press A to give him the kettle.",
    keys: "Walk to Yousef and press Space to give him the kettle."
};

export const HINT_SAMI: ByInput = {
    touch: "Walk to Sami and press A to speak to him.",
    keys: "Walk to Sami and press Space to speak to him."
};

export const HINT_BATTERY: ByInput = {
    touch: "Walk to Mazen's station and press A to give him the battery.",
    keys: "Walk to Mazen's station and press Space to give him the battery."
};

export const HINT_RETURN: ByInput = {
    touch: "Walk into the blue tent and press A to speak to Huda.",
    keys: "Walk into the blue tent and press Space to speak to Huda."
};

export const HINT_MAP: ByInput = {
    touch: "Press Start, move with the pad and press A on the house.",
    keys: "Press M, move with the arrow keys and press Space on the house."
};

export const HINT_CLEARING: ByInput = {
    touch: "Face a pile of rubble and press A. Hold B to run.",
    keys: "Face a pile of rubble and press Space. Hold X to run."
};

export const HINT_FIND: ByInput = {
    touch: "Walk up to a house and press A to look at its door.",
    keys: "Walk up to a house and press Space to look at its door."
};

export const HINT_KEEP_KEYBOARD: ByInput = {
    touch: "Press B to keep the keyboard in your pockets, so it is safe.",
    keys: "Press E to keep the keyboard in your pockets, so it is safe."
};

export const HINT_PARTS: Message = "Look around the lane, and talk to whoever you meet.";
