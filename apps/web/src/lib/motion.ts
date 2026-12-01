// Small Motion (motion.dev, the Framer Motion engine) helpers for the app. Every one is a no-op under
// prefers-reduced-motion, and every one starts from the element's visible state, so nothing is ever
// left hidden if an animation does not run.
import { animate } from 'motion';

export const reduced = () =>
	typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const EASE = [0.16, 1, 0.3, 1] as const; // exponential ease-out: fast start, soft landing

/** use:rise: the element rises 8px into place and fades in once, when it mounts. */
export function rise(node: HTMLElement, opts: { delay?: number; y?: number } = {}) {
	if (reduced()) return;
	animate(node, { opacity: [0, 1], y: [opts.y ?? 8, 0] }, { duration: 0.35, delay: opts.delay ?? 0, ease: EASE });
}

/** use:stagger={i}: the first 12 items of a list rise in one after another; the rest just appear. */
export function stagger(node: HTMLElement, i: number) {
	if (i >= 12) return;
	rise(node, { delay: i * 0.025, y: 6 });
}

/** use:pop: an overlay scales up from 98% (the drop target). */
export function pop(node: HTMLElement) {
	if (reduced()) return;
	animate(node, { opacity: [0, 1], scale: [0.98, 1] }, { duration: 0.2, ease: EASE });
}
