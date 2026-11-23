// A tiny bus: the pad board says which drum played (row 0 kick, 1 snare, 2 hat, 3 rim) and on which step; the hero's vinyl scene listens.
const subs = new Set();
export const on = (cb) => (subs.add(cb), () => subs.delete(cb));
export const emit = (row, col) => subs.forEach((cb) => cb(row, col));
