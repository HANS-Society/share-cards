// SC-1 builds this (tasks/SC-1.md). Keep the five exports as they are.

/** The four kinds of picture, in their order (SPEC.md W1). */
export const KINDS = Object.freeze(['passport', 'badge', 'payout', 'rank']);

/** The kinds this member has, in KINDS order (SPEC.md W2). */
export function kindsOf(share) {
  throw new Error(`not built yet: ${typeof share}`);
}

/** The card record a drawing reads (SPEC.md W3 to W8). */
export function cardOf(share, choice) {
  throw new Error(`not built yet: ${typeof share}, ${typeof choice}`);
}

/** The address of X's post page with the card's words and the member's link (SPEC.md W9). */
export function postLink(card, link) {
  throw new Error(`not built yet: ${typeof card}, ${typeof link}`);
}

/** The name of the downloaded file (SPEC.md W10). */
export function fileName(card, size) {
  throw new Error(`not built yet: ${typeof card}, ${typeof size}`);
}
