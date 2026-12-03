import type { Story } from "../story/index.ts";

/**
 * One element of the words on screen. It builds its own DOM and styles, and `update` shows the story as it is now. It never changes the
 * story.
 */
export interface Component {
    readonly root: HTMLElement;
    update(story: Story, now: number): void;
}

/** Makes an element with a class, appended to a parent. */
export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent?: HTMLElement): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);
    node.className = className;
    parent?.append(node);
    return node;
};
