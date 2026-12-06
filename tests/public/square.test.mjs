// SPEC.md sections 5 and 6, square: drawSquare against HANS's drawings in reference/. The tests are in drawing.mjs.
import { drawSquare } from '../../site/share/square.js';
import { drawingTests } from './drawing.mjs';

drawingTests(drawSquare, 'square', ['ada-passport', 'ada-badge', 'ada-payout', 'ada-rank',
  'a_very_long_name_020-passport', 'kenji_m-rank']);
