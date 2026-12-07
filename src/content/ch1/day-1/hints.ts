// Words only: how to do what the quest line asks, shown in turn with it once Nour is on her mission. Keys on a keyboard, buttons on a touch screen.

export const hintAsk = (touch: boolean): string =>
    touch
        ? "Use the pad to walk. Stand beside a neighbour and press A to speak."
        : "Walk with the arrow keys or WASD. Stand beside a neighbour and press Space to speak.";

export const hintKettle = (touch: boolean): string =>
    touch ? "Walk to Yousef and press A to give him the kettle." : "Walk to Yousef and press Space to give him the kettle.";

export const hintSami = (touch: boolean): string =>
    touch ? "Walk to Sami and press A to speak to him." : "Walk to Sami and press Space to speak to him.";

export const hintBattery = (touch: boolean): string =>
    touch
        ? "Walk to Mazen's station and press A to give him the battery."
        : "Walk to Mazen's station and press Space to give him the battery.";

export const hintReturn = (touch: boolean): string =>
    touch ? "Walk into the blue tent and press A to speak to Huda." : "Walk into the blue tent and press Space to speak to Huda.";

export const hintMap = (touch: boolean): string =>
    touch ? "Press Start, move with the pad and press A on the house." : "Press M, move with the arrow keys and press Space on the house.";

export const hintClearing = (touch: boolean): string =>
    touch ? "Face a pile of rubble and press A. Hold B to run." : "Face a pile of rubble and press Space. Hold X to run.";

export const hintFind = (touch: boolean): string =>
    touch ? "Walk up to a house and press A to look at its door." : "Walk up to a house and press Space to look at its door.";

export const hintKeepKeyboard = (touch: boolean): string =>
    touch ? "Press B to keep the keyboard in your pockets, so it is safe." : "Press E to keep the keyboard in your pockets, so it is safe.";

export const HINT_PARTS = "Look around the lane, and talk to whoever you meet.";
