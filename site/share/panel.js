// SC-5 builds this (tasks/SC-5.md). Keep the two exports as they are. Until it is built, the page says so (demo.js).

/** The panel as one string of markup (SPEC.md P1 to P3). */
export function panelMarkup(view) {
  throw new Error(`not built yet: ${typeof view}`);
}

/** The panel on a page (SPEC.md P4 to P18): returns { open(request), close(), destroy() }. */
export function mountShare(env) {
  throw new Error(`not built yet: ${typeof env}`);
}
