// HANS supplies this file (SPEC.md L1 to L3). No task changes it.

/**
 * L1: Unbounded's advance widths at weight 600, in thousandths of an em, for every character a name or a title may
 * hold (measured from the kit's own font file, rounded up, so a text is never wider than its sum).
 */
export const WIDTHS = Object.freeze({
  '0': 917, '1': 508, '2': 824, '3': 831, '4': 847, '5': 799, '6': 849, '7': 741, '8': 883, '9': 849,
  '@': 1039, '_': 482, 'a': 817, 'b': 807, 'c': 753, 'd': 819, 'e': 729, 'f': 577, 'g': 805, 'h': 768,
  'i': 305, 'j': 305, 'k': 729, 'l': 305, 'm': 1196, 'n': 778, 'o': 785, 'p': 808, 'q': 808, 'r': 542,
  's': 734, 't': 592, 'u': 766, 'v': 756, 'w': 1131, 'x': 701, 'y': 762, 'z': 683, 'A': 943, 'B': 875,
  'C': 929, 'D': 919, 'E': 787, 'F': 763, 'G': 960, 'H': 931, 'I': 336, 'J': 800, 'K': 861, 'L': 758,
  'M': 1222, 'N': 964, 'O': 961, 'P': 806, 'Q': 962, 'R': 841, 'S': 834, 'T': 810, 'U': 875, 'V': 923,
  'W': 1350, 'X': 852, 'Y': 910, 'Z': 800, ' ': 252, '.': 290, ',': 293, ':': 320, ';': 324, "'": 264,
  '&': 925, '(': 376, ')': 376, '!': 313, '?': 692, '+': 620, '-': 366, '…': 819,
});

/** L1: the widest character, for one the table does not hold. */
export const WIDEST = 1350;

/** L2: how wide `text` is, in thousandths of an em: the sum of its characters' widths. */
export function units(text) {
  let sum = 0;
  for (const c of String(text)) sum += Object.hasOwn(WIDTHS, c) ? WIDTHS[c] : WIDEST;
  return sum;
}

/** L3: the largest whole font size, at most `max`, at which `text` fits a line `box` units long. */
export function fitSize(text, box, max) {
  return Math.min(max, Math.floor((box * 1000) / Math.max(1, units(text))));
}
