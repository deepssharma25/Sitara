/* Sitara — cartoon icon library, Tara the Star mascot, celebration FX.
   Ported verbatim from the prototype's icons.js. These are the brand assets;
   do not swap them for a generic icon set. Exposes TaraIcons (SVG components)
   + TaraFX (Confetti, Burst, Flame) as ES-module exports.

   Changes from the original:
   1. Plumbing — the IIFE that hung the library off window.* now imports React
      directly and exports the two objects. All SVG path data is unchanged.
   2. Softened outlines (design call, Jul 2026): INK went from near-black
      #4A3521 to a warm brown, and true outline widths were thinned ~13%.
      Structural strokes (Tara's legs, broom handle, elephant trunk, rainbow
      arcs) kept their weight — thinning those would change the art, not the
      line quality. */
/* eslint-disable */
// @ts-nocheck
import React from "react";

function E() {
  return React.createElement.apply(null, arguments);
}
  var INK = '#6E5238'; // softened from #4A3521 — warm brown outline, not near-black
  // Tara's own palette: outlining her in a deep shade of her gold (rather than
  // neutral brown) is what makes her read soft instead of harsh.
  var GOLD = '#FFC93C';
  var GOLD_DEEP = '#C9872B';
  var FOOT = '#E2795B';
  var FOOT_DEEP = '#B65B41';

  function wrap(p, kids) {
    var size = parseInt((p && p.size) || 96, 10);
    return E.apply(null, ['svg', {
      width: size, height: size, viewBox: '0 0 96 96', fill: 'none',
      'aria-hidden': 'true', style: { display: 'block', overflow: 'visible' }
    }].concat(kids));
  }
  function smile(cx, cy, w) {
    w = w || 6;
    return E('path', { d: 'M' + (cx - w) + ' ' + cy + ' Q ' + cx + ' ' + (cy + w * 0.9) + ' ' + (cx + w) + ' ' + cy, stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', fill: 'none' });
  }
  function eyes(cx, cy, dx, r, lx, ly) {
    dx = dx || 7; r = r || 2.8; lx = lx || 0; ly = ly || 0;
    return E('g', null,
      E('circle', { cx: cx - dx + lx, cy: cy + ly, r: r, fill: INK }),
      E('circle', { cx: cx + dx + lx, cy: cy + ly, r: r, fill: INK }),
      E('circle', { cx: cx - dx + lx + 1, cy: cy + ly - 1, r: r * 0.32, fill: '#FFF' }),
      E('circle', { cx: cx + dx + lx + 1, cy: cy + ly - 1, r: r * 0.32, fill: '#FFF' })
    );
  }
  function closedEyes(cx, cy, dx, up) {
    dx = dx || 7;
    var b = up ? -4 : 4;
    return E('g', null,
      E('path', { d: 'M' + (cx - dx - 3) + ' ' + cy + ' q 3 ' + b + ' 6 0', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M' + (cx + dx - 3) + ' ' + cy + ' q 3 ' + b + ' 6 0', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', fill: 'none' })
    );
  }
  function blushO(cx, cy, dx) {
    dx = dx || 11;
    return E('g', { opacity: 0.55 },
      E('circle', { cx: cx - dx, cy: cy + 3, r: 3.2, fill: '#FF9D8A' }),
      E('circle', { cx: cx + dx, cy: cy + 3, r: 3.2, fill: '#FF9D8A' })
    );
  }
  function face(cx, cy) { return E('g', null, eyes(cx, cy - 1), smile(cx, cy + 4), blushO(cx, cy)); }
  function spark(x, y, s, color) {
    s = s || 1; color = color || '#FFC93C';
    return E('path', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')', d: 'M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z', fill: color });
  }

  var STAR_PTS = '48,14 56.1,34.8 78.4,36.1 61.1,50.3 66.8,71.9 48,59.8 29.2,71.9 34.9,50.3 17.6,36.1 39.9,34.8';

  /* ============ TASK + REWARD ICONS ============ */
  var I = {};

  I.plate = function (p) {
    return wrap(p, [
      E('circle', { cx: 48, cy: 52, r: 31, fill: '#FDEFD8', stroke: INK, strokeWidth: 3 }),
      E('circle', { cx: 48, cy: 52, r: 19, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.2 }),
      face(48, 52),
      spark(20, 20, 1), spark(76, 16, 0.8, '#FF9D8A'), spark(84, 60, 0.6)
    ]);
  };

  I.plant = function (p) {
    return wrap(p, [
      E('path', { d: 'M48 46 V24', stroke: '#3F9457', strokeWidth: 3.4, strokeLinecap: 'round' }),
      E('ellipse', { cx: 35, cy: 31, rx: 9.5, ry: 5.5, transform: 'rotate(-28 35 31)', fill: '#57B26A', stroke: INK, strokeWidth: 2.2 }),
      E('ellipse', { cx: 61, cy: 31, rx: 9.5, ry: 5.5, transform: 'rotate(28 61 31)', fill: '#57B26A', stroke: INK, strokeWidth: 2.2 }),
      E('ellipse', { cx: 48, cy: 17, rx: 6, ry: 8.5, fill: '#6BC17D', stroke: INK, strokeWidth: 2.2 }),
      E('path', { d: 'M30 54 h36 l-4 22 q-14 6 -28 0 z', fill: '#E2795B', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
      E('rect', { x: 26, y: 46, width: 44, height: 10, rx: 5, fill: '#F09A73', stroke: INK, strokeWidth: 2.6 }),
      E('g', null, eyes(48, 63, 6, 2.4), smile(48, 67, 5), blushO(48, 63, 10)),
      spark(78, 22, 0.7)
    ]);
  };

  function sock(tx, ty, rot, color) {
    return E('g', { transform: 'translate(' + tx + ' ' + ty + ') rotate(' + rot + ')' },
      E('path', { d: 'M3 4 H19 V22 Q19 28 25 31 L32 35 Q38 38 35 44 Q32 49 26 46 L11 39 Q3 35 3 27 Z', fill: color, stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
      E('rect', { x: 1, y: 0, width: 20, height: 9, rx: 4.5, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.6 }),
      E('path', { d: 'M4 15 H18', stroke: 'rgba(255,255,255,.75)', strokeWidth: 2.6, strokeLinecap: 'round' }),
      eyes(11, 15, 3.6, 1.7), smile(11, 18.5, 3.4)
    );
  }
  I.socks = function (p) {
    return wrap(p, [
      sock(16, 16, -10, '#63C3CE'),
      sock(50, 24, 8, '#FF8A70'),
      spark(50, 12, 0.7), spark(86, 34, 0.6, '#FF9D8A'), spark(14, 66, 0.6)
    ]);
  };

  I.bottle = function (p) {
    return wrap(p, [
      E('rect', { x: 34, y: 28, width: 28, height: 48, rx: 12, fill: '#C4E9EE' }),
      E('path', { d: 'M34 54 q7 -5 14 0 q7 5 14 0 v10 a12 12 0 0 1 -12 12 h-4 a12 12 0 0 1 -12 -12 z', fill: '#6FC9D8' }),
      E('rect', { x: 34, y: 28, width: 28, height: 48, rx: 12, fill: 'none', stroke: INK, strokeWidth: 3 }),
      E('rect', { x: 40, y: 16, width: 16, height: 15, rx: 5, fill: '#0F8378', stroke: INK, strokeWidth: 2.6 }),
      E('g', null, eyes(48, 41, 6, 2.4), smile(48, 45, 5)),
      E('path', { d: 'M72 26 q5 7 0 11 q-5 -4 0 -11 z', fill: '#7FD4E8', stroke: INK, strokeWidth: 1.8 }),
      spark(20, 40, 0.7)
    ]);
  };

  I.table = function (p) {
    return wrap(p, [
      E('rect', { x: 24, y: 52, width: 7, height: 26, rx: 3.5, fill: '#C98A4B', stroke: INK, strokeWidth: 2.6 }),
      E('rect', { x: 65, y: 52, width: 7, height: 26, rx: 3.5, fill: '#C98A4B', stroke: INK, strokeWidth: 2.6 }),
      E('ellipse', { cx: 32, cy: 41, rx: 10, ry: 4.5, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.2 }),
      E('path', { d: 'M52 38 h18 a9 9 0 0 1 -18 0 Z', fill: '#E2795B', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
      E('path', { d: 'M58 30 q-2 -4 1 -8', stroke: '#B98A5A', strokeWidth: 2.2, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M65 30 q2 -4 -1 -8', stroke: '#B98A5A', strokeWidth: 2.2, strokeLinecap: 'round', fill: 'none' }),
      E('rect', { x: 12, y: 44, width: 72, height: 12, rx: 6, fill: '#E0A661', stroke: INK, strokeWidth: 3 }),
      E('g', null, eyes(48, 49.5, 5, 2), smile(48, 52, 4)),
      spark(84, 22, 0.7)
    ]);
  };

  function shoe(tx, ty, color) {
    return E('g', { transform: 'translate(' + tx + ' ' + ty + ')' },
      E('path', { d: 'M2 18 V10 Q2 4 8 4 H15 Q23 4 27 12 L30 18 Z', fill: color, stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
      E('path', { d: 'M0 18 H32', stroke: INK, strokeWidth: 3, strokeLinecap: 'round' }),
      E('circle', { cx: 13, cy: 8.5, r: 1.4, fill: '#FFF' }),
      E('circle', { cx: 17, cy: 8.5, r: 1.4, fill: '#FFF' }),
      eyes(9, 11, 3.2, 1.6), smile(9, 14, 3)
    );
  }
  I.shoes = function (p) {
    return wrap(p, [
      shoe(14, 38, '#63A5E8'),
      shoe(50, 38, '#FF8A70'),
      E('rect', { x: 10, y: 60, width: 76, height: 8, rx: 4, fill: '#C98A4B', stroke: INK, strokeWidth: 2.6 }),
      E('rect', { x: 16, y: 68, width: 6, height: 12, rx: 3, fill: '#B0763C', stroke: INK, strokeWidth: 2.2 }),
      E('rect', { x: 74, y: 68, width: 6, height: 12, rx: 3, fill: '#B0763C', stroke: INK, strokeWidth: 2.2 }),
      spark(48, 22, 0.8), spark(82, 28, 0.6)
    ]);
  };

  I.pet = function (p) {
    return wrap(p, [
      E('ellipse', { cx: 31, cy: 25, rx: 6.5, ry: 10.5, transform: 'rotate(22 31 25)', fill: '#C98A4B', stroke: INK, strokeWidth: 2.6 }),
      E('ellipse', { cx: 65, cy: 25, rx: 6.5, ry: 10.5, transform: 'rotate(-22 65 25)', fill: '#C98A4B', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 48, cy: 36, r: 19, fill: '#E8B77D', stroke: INK, strokeWidth: 3 }),
      E('ellipse', { cx: 48, cy: 43, rx: 8.5, ry: 6, fill: '#F7DDB5' }),
      E('circle', { cx: 48, cy: 39.5, r: 2.8, fill: INK }),
      smile(48, 44, 4),
      eyes(48, 32, 7.5, 2.6), blushO(48, 35, 13.5),
      E('path', { d: 'M30 66 h36 l-3 11 q-15 5 -30 0 z', fill: '#E2543A', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
      E('circle', { cx: 42, cy: 64, r: 2.6, fill: '#8C5A2B' }),
      E('circle', { cx: 48, cy: 63, r: 2.6, fill: '#8C5A2B' }),
      E('circle', { cx: 54, cy: 64, r: 2.6, fill: '#8C5A2B' }),
      E('g', { transform: 'translate(72 56) rotate(24)' },
        E('rect', { x: 0, y: -2.5, width: 14, height: 5, rx: 2.5, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.2 }),
        E('circle', { cx: 0, cy: -3, r: 3, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.2 }),
        E('circle', { cx: 0, cy: 3, r: 3, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.2 }),
        E('circle', { cx: 14, cy: -3, r: 3, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.2 }),
        E('circle', { cx: 14, cy: 3, r: 3, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.2 })
      )
    ]);
  };

  I.bag = function (p) {
    return wrap(p, [
      E('path', { d: 'M36 30 q12 -14 24 0', stroke: INK, strokeWidth: 3.4, fill: 'none', strokeLinecap: 'round' }),
      E('rect', { x: 26, y: 28, width: 44, height: 46, rx: 16, fill: '#8B7BE8', stroke: INK, strokeWidth: 3 }),
      E('path', { d: 'M30 41 h36', stroke: 'rgba(255,255,255,.5)', strokeWidth: 2.2, strokeDasharray: '2 4', strokeLinecap: 'round' }),
      E('rect', { x: 34, y: 46, width: 28, height: 22, rx: 10, fill: '#B3A7F5', stroke: INK, strokeWidth: 2.6 }),
      eyes(48, 54, 5, 2.2), smile(48, 58, 4), blushO(48, 54, 9),
      spark(80, 24, 0.7), spark(14, 52, 0.6, '#FF9D8A')
    ]);
  };

  I.diya = function (p) {
    return wrap(p, [
      E('circle', { cx: 48, cy: 38, r: 15, fill: 'rgba(255,201,60,.28)' }),
      E('path', { d: 'M48 24 q9 11 0 19 q-9 -8 0 -19 z', fill: '#FFAD33', stroke: '#E2662A', strokeWidth: 2.2 }),
      E('path', { d: 'M48 32 q4 5.5 0 9.5 q-4 -4 0 -9.5 z', fill: '#FFE28A' }),
      E('path', { d: 'M26 48 q22 16 44 0 l-5 15 q-17 9 -34 0 z', fill: '#D96A4B', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
      eyes(48, 57, 7, 2.4), smile(48, 61, 5),
      E('circle', { cx: 28, cy: 80, r: 3.2, fill: '#FFAD33' }),
      E('circle', { cx: 38, cy: 82, r: 3.2, fill: '#FF8A70' }),
      E('circle', { cx: 48, cy: 83, r: 3.2, fill: '#FFAD33' }),
      E('circle', { cx: 58, cy: 82, r: 3.2, fill: '#FF8A70' }),
      E('circle', { cx: 68, cy: 80, r: 3.2, fill: '#FFAD33' }),
      spark(20, 26, 0.8), spark(76, 22, 0.8)
    ]);
  };

  I.broom = function (p) {
    return wrap(p, [
      E('path', { d: 'M64 8 L44 50', stroke: INK, strokeWidth: 8, strokeLinecap: 'round' }),
      E('path', { d: 'M64 8 L44 50', stroke: '#C98A4B', strokeWidth: 4.5, strokeLinecap: 'round' }),
      E('path', { d: 'M42 46 l19 10 q-3 19 -27 15 q-7 -15 8 -25 z', fill: '#F2C879', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
      E('path', { d: 'M46 55 q-6 6 -8 13', stroke: '#D9A24E', strokeWidth: 2.2, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M52 58 q-5 5 -7 11', stroke: '#D9A24E', strokeWidth: 2.2, strokeLinecap: 'round', fill: 'none' }),
      eyes(43, 61, 3.4, 1.6), smile(43, 64.5, 3),
      spark(72, 70, 0.7), spark(18, 62, 0.6), spark(24, 26, 0.6, '#FF9D8A')
    ]);
  };

  I.starTask = function (p) {
    return wrap(p, [
      E('g', { transform: 'translate(7 8) scale(0.85)' },
        E('polygon', { points: STAR_PTS, fill: '#FFC93C', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' }),
        eyes(48, 41, 8, 3), smile(48, 46, 6), blushO(48, 42, 14)
      ),
      spark(84, 20, 0.8), spark(12, 70, 0.7, '#FF9D8A')
    ]);
  };

  I.screen = function (p) {
    return wrap(p, [
      E('rect', { x: 16, y: 22, width: 64, height: 44, rx: 10, fill: '#3A3F73', stroke: INK, strokeWidth: 3 }),
      E('rect', { x: 22, y: 28, width: 52, height: 32, rx: 6, fill: '#8FD8E8' }),
      E('path', { d: 'M44 37 l12 7 -12 7 z', fill: '#FFF', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
      E('path', { d: 'M40 66 h16 l3 9 h-22 z', fill: '#C9CDF2', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
      spark(24, 14, 0.8), spark(80, 72, 0.7), spark(84, 18, 0.6, '#FF9D8A')
    ]);
  };

  I.meal = function (p) {
    return wrap(p, [
      E('path', { d: 'M40 28 q-3 -6 2 -12', stroke: '#B9A78E', strokeWidth: 2.6, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M56 30 q3 -6 -2 -12', stroke: '#B9A78E', strokeWidth: 2.6, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M22 44 h52 q0 26 -26 26 q-26 0 -26 -26 z', fill: '#E2795B', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
      E('rect', { x: 18, y: 38, width: 60, height: 9, rx: 4.5, fill: '#F09A73', stroke: INK, strokeWidth: 2.6 }),
      eyes(48, 55, 7, 2.6), smile(48, 59, 5.5), blushO(48, 55, 13),
      spark(80, 26, 0.8), spark(14, 30, 0.7)
    ]);
  };

  I.kite = function (p) {
    return wrap(p, [
      E('ellipse', { cx: 20, cy: 22, rx: 10, ry: 6, fill: '#E4F3F6', stroke: 'rgba(110,82,56,.28)', strokeWidth: 1.8 }),
      E('ellipse', { cx: 79, cy: 62, rx: 9, ry: 5.5, fill: '#E4F3F6', stroke: 'rgba(110,82,56,.28)', strokeWidth: 1.8 }),
      E('path', { d: 'M48 64 q-8 9 0 15 q8 6 2 13', stroke: INK, strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' }),
      E('g', { transform: 'translate(41 78)', stroke: '#FF8A70', strokeWidth: 2.6, strokeLinecap: 'round' }, E('path', { d: 'M-4 -2 L4 2 M-4 2 L4 -2' })),
      E('g', { transform: 'translate(52 89)', stroke: '#FF8A70', strokeWidth: 2.6, strokeLinecap: 'round' }, E('path', { d: 'M-4 -2 L4 2 M-4 2 L4 -2' })),
      E('path', { d: 'M48 8 L74 38 L48 66 L22 38 Z', fill: '#FF8A70', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
      E('path', { d: 'M48 8 V66 M22 38 H74', stroke: 'rgba(110,82,56,.28)', strokeWidth: 1.8 }),
      eyes(48, 35, 6.5, 2.6), smile(48, 41, 5), blushO(48, 36, 12),
      spark(82, 14, 0.8)
    ]);
  };

  I.moon = function (p) {
    return wrap(p, [
      E('path', { d: 'M62 10 a28 28 0 1 0 24 42 a22 22 0 1 1 -24 -42 z', fill: '#FFD75E', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
      closedEyes(56, 42, 6, false),
      smile(56, 49, 4.5),
      E('circle', { cx: 45, cy: 46, r: 3, fill: '#FF9D8A', opacity: 0.55 }),
      E('path', { d: 'M18 22 h10 l-10 10 h10', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }),
      E('path', { d: 'M32 12 h6 l-6 6 h6', stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }),
      spark(20, 62, 0.8, '#FFD75E'), spark(32, 46, 0.5, '#FFD75E')
    ]);
  };

  I.movie = function (p) {
    return wrap(p, [
      E('circle', { cx: 36, cy: 32, r: 6, fill: '#FFE9A8', stroke: INK, strokeWidth: 2.2 }),
      E('circle', { cx: 47, cy: 27, r: 6.5, fill: '#FFE9A8', stroke: INK, strokeWidth: 2.2 }),
      E('circle', { cx: 58, cy: 32, r: 6, fill: '#FFE9A8', stroke: INK, strokeWidth: 2.2 }),
      E('path', { d: 'M28 42 l6 34 h28 l6 -34 z', fill: '#FFFAEE', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
      E('path', { d: 'M39 42 l2.5 34', stroke: '#E2543A', strokeWidth: 5 }),
      E('path', { d: 'M57 42 l-2.5 34', stroke: '#E2543A', strokeWidth: 5 }),
      E('rect', { x: 26, y: 38, width: 44, height: 8, rx: 4, fill: '#E2543A', stroke: INK, strokeWidth: 2.6 }),
      eyes(48, 57, 5, 2.2), smile(48, 61, 4.5),
      spark(78, 22, 0.8), spark(16, 50, 0.6)
    ]);
  };

  I.ticket = function (p) {
    return wrap(p, [
      E('rect', { x: 14, y: 30, width: 68, height: 36, rx: 10, fill: '#8B7BE8', stroke: INK, strokeWidth: 3 }),
      E('path', { d: 'M34 34 V62', stroke: 'rgba(255,255,255,.7)', strokeWidth: 2.2, strokeDasharray: '3 5', strokeLinecap: 'round' }),
      spark(58, 48, 1.7, '#FFE28A'),
      E('circle', { cx: 24, cy: 48, r: 3, fill: 'rgba(255,255,255,.7)' }),
      spark(84, 22, 0.7), spark(12, 74, 0.6, '#FF9D8A')
    ]);
  };

  /* ============ KID AVATARS ============ */
  I.tiger = function (p) {
    return wrap(p, [
      E('circle', { cx: 28, cy: 28, r: 9, fill: '#FFA24D', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 68, cy: 28, r: 9, fill: '#FFA24D', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 28, cy: 28, r: 4, fill: '#FFD1A3' }),
      E('circle', { cx: 68, cy: 28, r: 4, fill: '#FFD1A3' }),
      E('circle', { cx: 48, cy: 50, r: 27, fill: '#FFA24D', stroke: INK, strokeWidth: 3 }),
      E('path', { d: 'M42 27 v7 M48 25 v8 M54 27 v7', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' }),
      E('path', { d: 'M22 44 h6 M68 44 h6', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' }),
      E('ellipse', { cx: 48, cy: 59, rx: 9.5, ry: 6.5, fill: '#FFE3C2' }),
      E('circle', { cx: 48, cy: 55.5, r: 2.8, fill: INK }),
      smile(48, 60, 4),
      eyes(48, 46, 9.5, 3), blushO(48, 50, 17)
    ]);
  };

  I.peacock = function (p) {
    return wrap(p, [
      E('path', { d: 'M40 30 L35 15 M48 28 V12 M56 30 L61 15', stroke: '#1E7C76', strokeWidth: 2.6, strokeLinecap: 'round' }),
      E('circle', { cx: 35, cy: 13, r: 4.5, fill: '#FFC93C', stroke: INK, strokeWidth: 2.2 }),
      E('circle', { cx: 48, cy: 10, r: 4.5, fill: '#FFC93C', stroke: INK, strokeWidth: 2.2 }),
      E('circle', { cx: 61, cy: 13, r: 4.5, fill: '#FFC93C', stroke: INK, strokeWidth: 2.2 }),
      E('circle', { cx: 48, cy: 52, r: 25, fill: '#2FA8A0', stroke: INK, strokeWidth: 3 }),
      E('circle', { cx: 48, cy: 38, r: 3.2, fill: '#1E7C76' }),
      eyes(48, 49, 9, 3),
      E('path', { d: 'M43 60 h10 l-5 7 z', fill: '#FFAD33', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
      blushO(48, 53, 16)
    ]);
  };

  I.elephant = function (p) {
    return wrap(p, [
      E('circle', { cx: 22, cy: 48, r: 14, fill: '#B9C4E8', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 74, cy: 48, r: 14, fill: '#B9C4E8', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 48, cy: 50, r: 25, fill: '#CBD4F0', stroke: INK, strokeWidth: 3 }),
      E('path', { d: 'M48 58 q-2 10 -9 15', stroke: INK, strokeWidth: 11, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M48 58 q-2 10 -9 15', stroke: '#CBD4F0', strokeWidth: 6.5, strokeLinecap: 'round', fill: 'none' }),
      eyes(48, 47, 9, 3), blushO(48, 51, 16.5)
    ]);
  };

  I.parrot = function (p) {
    return wrap(p, [
      E('path', { d: 'M48 26 q-2 -12 -12 -14', stroke: '#3F9457', strokeWidth: 3, strokeLinecap: 'round', fill: 'none' }),
      E('circle', { cx: 34, cy: 11, r: 4, fill: '#FF8A70', stroke: INK, strokeWidth: 2.2 }),
      E('circle', { cx: 48, cy: 52, r: 25, fill: '#5FBF6E', stroke: INK, strokeWidth: 3 }),
      eyes(48, 47, 9, 3),
      E('path', { d: 'M41 58 h14 q0 10 -7 10 q-7 0 -7 -10 z', fill: '#FFAD33', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
      blushO(48, 51, 16)
    ]);
  };

  I.monkey = function (p) {
    return wrap(p, [
      E('circle', { cx: 24, cy: 46, r: 10, fill: '#B07A4A', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 72, cy: 46, r: 10, fill: '#B07A4A', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 24, cy: 46, r: 4.5, fill: '#E8C39E' }),
      E('circle', { cx: 72, cy: 46, r: 4.5, fill: '#E8C39E' }),
      E('circle', { cx: 48, cy: 50, r: 25, fill: '#B07A4A', stroke: INK, strokeWidth: 3 }),
      E('ellipse', { cx: 48, cy: 56, rx: 15, ry: 12, fill: '#F2D9B8' }),
      E('path', { d: 'M48 25 q4 -6 9 -5', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', fill: 'none' }),
      eyes(48, 47, 8.5, 3), smile(48, 58, 5.5), blushO(48, 52, 17)
    ]);
  };

  I.panda = function (p) {
    return wrap(p, [
      E('circle', { cx: 28, cy: 30, r: 9, fill: '#3A3A3A', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 68, cy: 30, r: 9, fill: '#3A3A3A', stroke: INK, strokeWidth: 2.6 }),
      E('circle', { cx: 48, cy: 51, r: 26, fill: '#FFFAEE', stroke: INK, strokeWidth: 3 }),
      E('ellipse', { cx: 38.5, cy: 45, rx: 6.5, ry: 8, transform: 'rotate(-14 38.5 45)', fill: '#3A3A3A' }),
      E('ellipse', { cx: 57.5, cy: 45, rx: 6.5, ry: 8, transform: 'rotate(14 57.5 45)', fill: '#3A3A3A' }),
      E('circle', { cx: 39.5, cy: 44, r: 2.4, fill: '#FFF' }),
      E('circle', { cx: 56.5, cy: 44, r: 2.4, fill: '#FFF' }),
      E('circle', { cx: 48, cy: 56, r: 3, fill: '#3A3A3A' }),
      smile(48, 61, 4.5), blushO(48, 55, 16)
    ]);
  };

  /* ============ TARA THE STAR ============ */
  function arm(d, hx, hy, hr) {
    return E('g', null,
      E('path', { d: d, stroke: GOLD_DEEP, strokeWidth: 5.6, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: d, stroke: GOLD, strokeWidth: 3.8, strokeLinecap: 'round', fill: 'none' }),
      E('circle', { cx: hx, cy: hy, r: hr || 4, fill: GOLD, stroke: GOLD_DEEP, strokeWidth: 1.6 })
    );
  }
  function legs() {
    return E('g', null,
      E('path', { d: 'M42 61 Q41 70 40 75', stroke: GOLD_DEEP, strokeWidth: 5.6, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M42 61 Q41 70 40 75', stroke: GOLD, strokeWidth: 3.8, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M54 61 Q55 70 56 75', stroke: GOLD_DEEP, strokeWidth: 5.6, strokeLinecap: 'round', fill: 'none' }),
      E('path', { d: 'M54 61 Q55 70 56 75', stroke: GOLD, strokeWidth: 3.8, strokeLinecap: 'round', fill: 'none' }),
      E('ellipse', { cx: 38.5, cy: 79, rx: 5, ry: 3.4, fill: FOOT, stroke: FOOT_DEEP, strokeWidth: 1.6 }),
      E('ellipse', { cx: 57.5, cy: 79, rx: 5, ry: 3.4, fill: FOOT, stroke: FOOT_DEEP, strokeWidth: 1.6 })
    );
  }
  I.Tara = function (p) {
    var mood = (p && p.mood) || 'happy';
    var kids = [legs()];
    if (mood === 'cheer') {
      kids.push(arm('M34 48 Q22 38 20 28', 20, 27), arm('M62 48 Q74 38 76 28', 76, 27));
    } else if (mood === 'wait') {
      kids.push(arm('M34 50 Q40 58 44 59', 44, 59), arm('M62 50 Q56 58 52 59', 52, 59));
    } else if (mood === 'sleep') {
      kids.push(arm('M34 50 Q28 58 27 64', 27, 64), arm('M62 50 Q68 58 69 64', 69, 64));
    } else if (mood === 'determined') {
      kids.push(arm('M34 50 Q26 56 24 62', 24, 62), arm('M62 46 Q72 40 72 31', 72, 30, 5.5));
    } else {
      kids.push(arm('M34 50 Q22 52 18 46', 18, 46), arm('M62 48 Q72 40 74 30', 74, 29));
    }
    kids.push(E('polygon', { points: STAR_PTS, fill: GOLD, stroke: GOLD_DEEP, strokeWidth: 2.8, strokeLinejoin: 'round' }));
    if (mood === 'cheer') {
      kids.push(
        closedEyes(48, 40, 8, true),
        E('path', { d: 'M41 45 Q48 55 55 45 Q48 49 41 45 Z', fill: '#8C4A32' }),
        blushO(48, 42, 14),
        spark(14, 16, 1, '#FF9D8A'), spark(82, 12, 1.1), spark(88, 56, 0.7, '#63C3CE')
      );
    } else if (mood === 'wait') {
      kids.push(
        eyes(48, 39, 8, 3.2, 1.5, -1.5),
        E('circle', { cx: 48, cy: 47.5, r: 2.4, stroke: INK, strokeWidth: 2.2, fill: 'none' }),
        blushO(48, 42, 14),
        E('rect', { x: 58, y: 5, width: 30, height: 20, rx: 10, fill: '#FFFAEE', stroke: INK, strokeWidth: 2.6 }),
        E('path', { d: 'M66 24 l-4 8 l11 -6 z', fill: '#FFFAEE', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
        spark(73, 15, 0.9, '#FFAD33')
      );
    } else if (mood === 'sleep') {
      kids.push(
        closedEyes(48, 41, 8, false),
        E('circle', { cx: 48, cy: 47.5, r: 2, stroke: INK, strokeWidth: 2.2, fill: 'none' }),
        blushO(48, 42, 14),
        E('path', { d: 'M68 14 h9 l-9 9 h9', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }),
        E('path', { d: 'M82 6 h6 l-6 6 h6', stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' })
      );
    } else if (mood === 'determined') {
      kids.push(
        E('path', { d: 'M36 32 L44 35 M60 32 L52 35', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' }),
        eyes(48, 40, 8, 3),
        smile(48, 46, 4),
        E('path', { d: 'M76 16 q5 7 0 11 q-5 -4 0 -11 z', fill: '#7FD4E8' })
      );
    } else {
      kids.push(eyes(48, 40, 8, 3.2), smile(48, 46, 6), blushO(48, 42, 14), spark(80, 14, 0.9), spark(12, 60, 0.7, '#FF9D8A'));
    }
    return wrap(p, kids);
  };

  /* ============ COMPANION GARDEN STAGES ============ */
  I.Companion = function (p) {
    var st = parseInt((p && p.stage) || 0, 10);
    var kids = [];
    if (st === 0) {
      kids = [
        E('path', { d: 'M48 58 V44', stroke: '#3F9457', strokeWidth: 3.4, strokeLinecap: 'round' }),
        E('ellipse', { cx: 39, cy: 40, rx: 8.5, ry: 5, transform: 'rotate(-30 39 40)', fill: '#6BC17D', stroke: INK, strokeWidth: 2.2 }),
        E('ellipse', { cx: 57, cy: 40, rx: 8.5, ry: 5, transform: 'rotate(30 57 40)', fill: '#6BC17D', stroke: INK, strokeWidth: 2.2 }),
        E('path', { d: 'M20 70 q28 -17 56 0 l-4 12 h-48 z', fill: '#C98A4B', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
        eyes(48, 71, 6, 2.2), smile(48, 74.5, 4.5),
        spark(72, 30, 0.8), spark(24, 34, 0.6)
      ];
    } else if (st === 1) {
      kids = [
        E('path', { d: 'M48 48 V22', stroke: '#3F9457', strokeWidth: 3.4, strokeLinecap: 'round' }),
        E('ellipse', { cx: 36, cy: 36, rx: 9, ry: 5.5, transform: 'rotate(-28 36 36)', fill: '#57B26A', stroke: INK, strokeWidth: 2.2 }),
        E('ellipse', { cx: 60, cy: 36, rx: 9, ry: 5.5, transform: 'rotate(28 60 36)', fill: '#57B26A', stroke: INK, strokeWidth: 2.2 }),
        E('ellipse', { cx: 38, cy: 26, rx: 7, ry: 4.5, transform: 'rotate(-24 38 26)', fill: '#6BC17D', stroke: INK, strokeWidth: 2.2 }),
        E('circle', { cx: 48, cy: 17, r: 6, fill: '#FF9EC0', stroke: INK, strokeWidth: 2.2 }),
        E('circle', { cx: 48, cy: 17, r: 2, fill: '#FFC93C' }),
        E('path', { d: 'M30 54 h36 l-4 22 q-14 6 -28 0 z', fill: '#E2795B', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
        E('rect', { x: 26, y: 46, width: 44, height: 10, rx: 5, fill: '#F09A73', stroke: INK, strokeWidth: 2.6 }),
        eyes(48, 63, 6, 2.4), smile(48, 67, 5),
        spark(76, 20, 0.8)
      ];
    } else if (st === 2) {
      kids = [
        E('path', { d: 'M48 12 q17 0 21 15 q13 2 11 13 q-2 11 -15 11 h-34 q-13 0 -15 -11 q-2 -11 11 -13 q4 -15 21 -15 z', fill: '#57B26A', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }),
        E('circle', { cx: 36, cy: 32, r: 3.4, fill: '#FF8A70', stroke: INK, strokeWidth: 1.8 }),
        E('circle', { cx: 60, cy: 28, r: 3.4, fill: '#FF8A70', stroke: INK, strokeWidth: 1.8 }),
        E('circle', { cx: 50, cy: 40, r: 3.4, fill: '#FF8A70', stroke: INK, strokeWidth: 1.8 }),
        E('path', { d: 'M43 82 V51 h10 V82 z', fill: '#B07A4A', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
        E('path', { d: 'M30 82 h36', stroke: '#57B26A', strokeWidth: 3.4, strokeLinecap: 'round' }),
        eyes(48, 64, 5, 2), smile(48, 67.5, 4),
        spark(80, 50, 0.8), spark(16, 44, 0.7)
      ];
    } else {
      kids = [
        E('path', { d: 'M14 62 a34 34 0 0 1 68 0', stroke: '#FF8A70', strokeWidth: 5, fill: 'none', strokeLinecap: 'round' }),
        E('path', { d: 'M22 62 a26 26 0 0 1 52 0', stroke: '#FFC93C', strokeWidth: 5, fill: 'none', strokeLinecap: 'round' }),
        E('path', { d: 'M30 62 a18 18 0 0 1 36 0', stroke: '#6BC17D', strokeWidth: 5, fill: 'none', strokeLinecap: 'round' }),
        E('g', { transform: 'translate(28 30) scale(0.58)' },
          E('path', { d: 'M48 12 q17 0 21 15 q13 2 11 13 q-2 11 -15 11 h-34 q-13 0 -15 -11 q-2 -11 11 -13 q4 -15 21 -15 z', fill: '#57B26A', stroke: INK, strokeWidth: 3.4, strokeLinejoin: 'round' }),
          E('path', { d: 'M43 82 V51 h10 V82 z', fill: '#B07A4A', stroke: INK, strokeWidth: 3.4, strokeLinejoin: 'round' }),
          E('circle', { cx: 38, cy: 30, r: 4, fill: '#FF8A70', stroke: INK, strokeWidth: 2.2 }),
          E('circle', { cx: 58, cy: 32, r: 4, fill: '#FF8A70', stroke: INK, strokeWidth: 2.2 })
        ),
        E('g', null,
          E('circle', { cx: 22, cy: 76, r: 4.5, fill: '#FF9EC0', stroke: INK, strokeWidth: 2.2 }),
          E('circle', { cx: 22, cy: 76, r: 1.8, fill: '#FFC93C' }),
          E('path', { d: 'M22 82 v6', stroke: '#3F9457', strokeWidth: 2.6, strokeLinecap: 'round' })
        ),
        E('g', null,
          E('circle', { cx: 74, cy: 76, r: 4.5, fill: '#8B7BE8', stroke: INK, strokeWidth: 2.2 }),
          E('circle', { cx: 74, cy: 76, r: 1.8, fill: '#FFC93C' }),
          E('path', { d: 'M74 82 v6', stroke: '#3F9457', strokeWidth: 2.6, strokeLinecap: 'round' })
        ),
        E('path', { d: 'M14 88 h68', stroke: '#57B26A', strokeWidth: 3.4, strokeLinecap: 'round' }),
        spark(12, 30, 0.9), spark(84, 26, 1), spark(48, 6, 0.8, '#FF9D8A')
      ];
    }
    return wrap(p, kids);
  };

  /* ============ UI GLYPHS (currentColor strokes) ============ */
  var GLYPHS = {
    home: [['path', { d: 'M4 11 L12 4 L20 11 V20 H14.5 V15 H9.5 V20 H4 Z' }]],
    star: [['path', { d: 'M12 3 L14.7 8.6 L20.8 9.4 L16.4 13.7 L17.5 19.8 L12 16.9 L6.5 19.8 L7.6 13.7 L3.2 9.4 L9.3 8.6 Z' }]],
    bag: [['path', { d: 'M6.5 8 H17.5 L19 20 H5 Z' }], ['path', { d: 'M9 10 V7 a3 3 0 0 1 6 0 v3' }]],
    leaf: [['path', { d: 'M5 19 Q4 6 19 5 Q20 18 9 19 Q6.5 19 5 19 Z' }], ['path', { d: 'M5 19 Q10 12 15 9' }]],
    gift: [['rect', { x: 4, y: 10.5, width: 16, height: 9.5, rx: 1.5 }], ['rect', { x: 3, y: 7, width: 18, height: 3.5, rx: 1.5 }], ['path', { d: 'M12 7 V20 M12 7 Q7 7 8 3.8 Q11 2.8 12 7 Q13 2.8 16 3.8 Q17 7 12 7' }]],
    chart: [['path', { d: 'M5 19 V12 M12 19 V6 M19 19 V10' }], ['path', { d: 'M3 19 H21' }]],
    sliders: [['path', { d: 'M5 6.5 H19 M5 12 H19 M5 17.5 H19' }], ['circle', { cx: 9.5, cy: 6.5, r: 2.2 }], ['circle', { cx: 15, cy: 12, r: 2.2 }], ['circle', { cx: 8.5, cy: 17.5, r: 2.2 }]],
    check: [['path', { d: 'M5 13 L10 18 L19 7' }]],
    redo: [['path', { d: 'M6.5 5 v5.5 H12' }], ['path', { d: 'M6.8 10.2 A7.5 7.5 0 1 1 5 14.5' }]],
    plus: [['path', { d: 'M12 5 V19 M5 12 H19' }]],
    camera: [['rect', { x: 3, y: 7, width: 18, height: 13, rx: 3 }], ['circle', { cx: 12, cy: 13.5, r: 4 }], ['path', { d: 'M8.5 7 L10 4 H14 L15.5 7' }]],
    moon: [['path', { d: 'M15 3 a8.5 8.5 0 1 0 6 12 a7 7 0 0 1 -6 -12 Z' }]],
    sun: [['circle', { cx: 12, cy: 12, r: 4.2 }], ['path', { d: 'M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7 7 M17 17 L18.7 18.7 M18.7 5.3 L17 7 M7 17 L5.3 18.7' }]],
    users: [['circle', { cx: 9, cy: 8.5, r: 3.5 }], ['path', { d: 'M3 20 a6 6 0 0 1 12 0' }], ['circle', { cx: 17, cy: 9.5, r: 2.6 }], ['path', { d: 'M16 20 a5 5 0 0 1 5 -4.5' }]],
    ticket: [['rect', { x: 3.5, y: 7, width: 17, height: 10, rx: 2 }], ['path', { d: 'M9 7 V17', strokeDasharray: '2 2.5' }]],
    flame: [['path', { d: 'M12 3 Q16 8 18 11 A6.5 6.5 0 1 1 6 11 Q8 8 12 3 Z' }]],
    back: [['path', { d: 'M14.5 5 L7.5 12 L14.5 19' }]],
    x: [['path', { d: 'M6 6 L18 18 M18 6 L6 18' }]],
    clock: [['circle', { cx: 12, cy: 12, r: 8.5 }], ['path', { d: 'M12 7 V12 L15.5 14' }]],
    warn: [['path', { d: 'M12 4 L21 19.5 H3 Z' }], ['path', { d: 'M12 10 v4' }], ['circle', { cx: 12, cy: 16.8, r: 0.4 }]],
    globe: [['circle', { cx: 12, cy: 12, r: 8.5 }], ['path', { d: 'M3.5 12 H20.5' }], ['ellipse', { cx: 12, cy: 12, rx: 4, ry: 8.5 }]],
    bell: [['path', { d: 'M6 16 V11 a6 6 0 0 1 12 0 v5 l2 3 H4 Z' }], ['path', { d: 'M10 20 a2 2 0 0 0 4 0' }]]
  };
  I.Glyph = function (p) {
    var name = (p && p.name) || 'star';
    var size = parseInt((p && p.size) || 22, 10);
    var defs = GLYPHS[name] || GLYPHS.star;
    var kids = defs.map(function (d, i) {
      var props = Object.assign({ key: i, fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }, d[1]);
      return E(d[0], props);
    });
    return E.apply(null, ['svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true', style: { display: 'block', flexShrink: 0 } }].concat(kids));
  };

  const TaraIcons = I;

  /* ============ FX ============ */
  var FX = {};
  var CONF_COLORS = ['#FFC93C', '#FF8A70', '#2FC0B4', '#8B7BE8', '#FF9EC0', '#6BC17D'];

  FX.Confetti = function (p) {
    var R = React;
    var count = parseInt((p && p.count) || 90, 10);
    var pieces = R.useMemo(function () {
      var arr = [];
      for (var i = 0; i < count; i++) {
        arr.push({
          left: Math.random() * 100,
          delay: Math.random() * 0.45,
          dur: 1.9 + Math.random() * 1.4,
          sway: (Math.random() * 220 - 110).toFixed(0) + 'px',
          color: CONF_COLORS[i % CONF_COLORS.length],
          w: 7 + Math.random() * 6,
          h: 9 + Math.random() * 7,
          round: Math.random() > 0.6
        });
      }
      return arr;
    }, [count]);
    return E('div', { style: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 500, overflow: 'hidden' } },
      E('style', null, '@keyframes sitConfFall{0%{transform:translate3d(0,-14vh,0) rotate(0deg);opacity:1}88%{opacity:1}100%{transform:translate3d(var(--sw,0px),108vh,0) rotate(710deg);opacity:0}}'),
      pieces.map(function (c, i) {
        return E('div', {
          key: i,
          style: {
            position: 'absolute', top: 0, left: c.left + '%',
            width: c.w + 'px', height: c.h + 'px', background: c.color,
            borderRadius: c.round ? '50%' : '3px', '--sw': c.sway,
            animation: 'sitConfFall ' + c.dur + 's ' + c.delay + 's cubic-bezier(.25,.6,.35,1) both'
          }
        });
      })
    );
  };

  FX.Burst = function (p) {
    var R = React;
    var spokes = R.useMemo(function () {
      var a = [];
      for (var i = 0; i < 12; i++) a.push({ rot: i * 30, dist: 74 + (i % 3) * 16, s: i % 2 ? 0.7 : 1, color: i % 3 === 0 ? '#FF9D8A' : '#FFC93C', delay: (i % 4) * 0.03 });
      return a;
    }, []);
    return E('div', { style: { position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, pointerEvents: 'none', zIndex: 5 } },
      E('style', null,
        '@keyframes sitBurstFly{0%{transform:translateX(0) scale(.2);opacity:1}70%{opacity:1}100%{transform:translateX(var(--d,80px)) scale(var(--s,1));opacity:0}}' +
        '@keyframes sitBurstRing{0%{transform:translate(-50%,-50%) scale(.15);opacity:.9}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}'
      ),
      E('div', { style: { position: 'absolute', left: 0, top: 0, width: '190px', height: '190px', border: '5px solid #FFC93C', borderRadius: '50%', transform: 'translate(-50%,-50%)', animation: 'sitBurstRing .7s ease-out both' } }),
      spokes.map(function (s, i) {
        return E('div', { key: i, style: { position: 'absolute', left: 0, top: 0, transform: 'rotate(' + s.rot + 'deg)' } },
          E('div', { style: { '--d': s.dist + 'px', '--s': s.s, animation: 'sitBurstFly .8s ' + s.delay + 's cubic-bezier(.2,.7,.3,1) both' } },
            E('svg', { width: 20, height: 20, viewBox: '0 0 20 20', style: { display: 'block', marginLeft: '-10px', marginTop: '-10px' } },
              E('path', { d: 'M10 1 L12.2 7.4 L19 10 L12.2 12.6 L10 19 L7.8 12.6 L1 10 L7.8 7.4 Z', fill: s.color })
            )
          )
        );
      })
    );
  };

  FX.Flame = function (p) {
    var size = parseInt((p && p.size) || 56, 10);
    var still = p && (p.still === true || p.still === 'true');
    return E('div', { style: { display: 'inline-block', lineHeight: 0 } },
      E('style', null, '@keyframes sitFlick{0%,100%{transform:scaleY(1) rotate(-1deg)}50%{transform:scaleY(1.07) rotate(1.5deg)}}'),
      E('div', { style: { transformOrigin: '50% 90%', animation: still ? 'none' : 'sitFlick 1.1s ease-in-out infinite' } },
        E('svg', { width: size, height: size, viewBox: '0 0 64 64', style: { display: 'block' } },
          E('path', { d: 'M32 4 C 39 16 52 24 52 40 A 20 20 0 1 1 12 40 C 12 26 25 16 32 4 Z', fill: '#FF8A4D', stroke: '#E2662A', strokeWidth: 2.6, strokeLinejoin: 'round' }),
          E('path', { d: 'M32 24 C 36 31 44 35 44 44 A 12 12 0 1 1 20 44 C 20 37 28 31 32 24 Z', fill: '#FFC93C' }),
          E('ellipse', { cx: 32, cy: 46, rx: 5, ry: 6, fill: '#FFF3D6' })
        )
      )
    );
  };

  const TaraFX = FX;

export { TaraIcons, TaraFX };
export default TaraIcons;
