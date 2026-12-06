// SPEC.md sections 5 and 6, wide: drawWide against HANS's drawings in reference/. The tests are in drawing.mjs.
import { drawWide } from '../../site/share/wide.js';
import { drawingTests } from './drawing.mjs';

drawingTests(drawWide, 'wide', ['ada-passport', 'ada-badge', 'ada-payout', 'ada-rank', 'otto99-passport',
  'a_very_long_name_020-payout', 'zed-rank']);
