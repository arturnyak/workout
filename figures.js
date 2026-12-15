'use strict';
/*
 * Animated exercise figures, drawn from key poses. Own drawings, no external media.
 *
 * Canvas: 200 x 150, floor at y = 138, contact points at y = 134.
 * Side view ('s'): the body faces right. Lying on the back: head left. On the stomach: head right.
 * Front view ('f'): also used for "seen from above" (top: 1).
 * Pose: p hip, t torso angle (0 = up, 90 = right), h/H hands, f/F feet, e/E elbows, k/K knees,
 *       c back curve (+ = round), tl torso length. Lower case = near (front view: left) limb.
 *       Knees and elbows are calculated when they are not given. h: 'hd' = hand on the head.
 */
const Figures = (() => {
  const LEG = 29, ARM = 20, TORSO = 40, HEAD = 15;
  const o = (a, b) => Object.assign({}, a, b);

  /* ---- base poses ---- */
  const ST = { p: [100, 76], t: 0, h: [103, 115], f: [100, 134], F: [104, 134] };              // standing, side
  const FR = { p: [100, 76], t: 0, h: [80, 74], H: [120, 74], f: [91, 134], F: [109, 134] };   // standing, front
  const HIPS = { e: [72, 56], h: [91, 72], E: [128, 56], H: [109, 72] };                       // hands on hips, front
  const PRAY = { h: [98, 58], H: [102, 58], e: [80, 60], E: [120, 60] };
  const PL = { p: [103, 110], t: 69, h: [140, 134], f: [49, 131], F: [52, 131] };              // high plank
  const EP = { p: [100, 121], t: 80, e: [140, 134], h: [160, 134], E: [142, 133], H: [161, 133], f: [43, 131], F: [46, 131] };
  const KP = { p: [106, 117], t: 57, h: [140, 134], k: [82, 133], f: [55, 124], K: [84, 133], F: [58, 124] }; // kneeling plank
  const KD = o(KP, { p: [110, 127], t: 81 });
  const Q = { p: [75, 105], t: 75, h: [114, 134], k: [75, 134], f: [46, 134], K: [78, 134], F: [49, 134] };   // all fours
  const SU = { p: [95, 130], t: -90, h: [95, 133], f: [125, 134], F: [128, 134] };             // on the back, knees bent
  const SL = o(SU, { f: [153, 132], F: [153, 130] });                                         // on the back, legs long
  const DD = { p: [80, 77], t: 133, h: [138, 133], f: [60, 131], F: [64, 131] };               // downward dog
  const CB = { p: [95, 129], t: 45, h: [129, 134], f: [37, 131], F: [40, 131], pt: 1 };        // cobra
  const TOP = { p: [100, 84], t: 0, f: [92, 142], F: [108, 142], h: [84, 88], H: [116, 88] };  // seen from above
  const SQ = { p: [82, 106], t: 35, f: [98, 134], F: [102, 134], h: [146, 70] };
  const BR = { p: [92, 114], t: -114, h: [92, 133], f: [125, 134], F: [128, 134] };            // bridge
  const LUNGE = { p: [92, 106], t: 5, h: [98, 112], f: [116, 134], F: [52, 130] };
  const LOW = { p: [88, 112], t: 65, h: [126, 134], f: [122, 134], F: [32, 130] };
  const mir = a => {                                                                          // mirror a front pose
    const m = v => Array.isArray(v) ? [200 - v[0], v[1]] : v, r = { p: m(a.p), t: -(a.t || 0) };
    [['h', 'H'], ['e', 'E'], ['f', 'F'], ['k', 'K']].forEach(([x, y]) => { if (a[x]) r[y] = m(a[x]); if (a[y]) r[x] = m(a[y]); });
    ['c', 'tl', 'nolegs'].forEach(k => { if (a[k] !== undefined) r[k] = a[k]; });
    return r;
  };
  const swap = a => { const r = o(a, {}); [['h', 'H'], ['e', 'E'], ['f', 'F'], ['k', 'K']].forEach(([x, y]) => { delete r[x]; delete r[y]; if (a[y]) r[x] = a[y]; if (a[x]) r[y] = a[x]; }); return r; };
  const both = (n, a) => [n, a, n, mir(a)];

  /* ---- exercises: v view, k key poses (loop), d seconds per move, how = short text ---- */
  const X = {};
  // Slow tempo: strength moves and stretches run at SLOW speed, fast moves (d < 1) keep their speed.
  const SLOW = 2.4;
  const add = (name, v, k, how, more) => { const x = X[name] = o({ v, k, how, d: 1.1 }, more || {}); if (x.d >= 1) x.d *= SLOW; };

  // warmup
  add('dynamic side bends', 'f', both(o(FR, { f: [84, 134], F: [116, 134] }), { p: [103, 78], t: -28, h: [66, 78], H: [52, 14], E: [84, 22], f: [84, 134], F: [116, 134] }), 'Feet apart. Bend to one side, the other arm goes over the head. Change sides.');
  add('elbow rotations', 'f', [
    o(FR, { e: [68, 38], h: [68, 18], E: [132, 38], H: [132, 18] }), o(FR, { e: [68, 38], h: [48, 38], E: [132, 38], H: [152, 38] }),
    o(FR, { e: [68, 38], h: [68, 58], E: [132, 38], H: [132, 58] }), o(FR, { e: [68, 38], h: [86, 46], E: [132, 38], H: [114, 46] })],
    'Upper arms out to the sides. Make circles with the forearms.', { d: .4, linear: 1 });
  add('cross body shoulder stretch', 'f', [o(FR, { h: [128, 44], e: [108, 43], E: [128, 56], H: [110, 46] }), o(FR, { h: [132, 41], e: [111, 41], E: [128, 54], H: [112, 43] })], 'One straight arm across the chest. Pull it in with the other arm.', { d: 1.6 });
  add('roll down', 's', [ST, { p: [96, 76], t: 70, c: 9, h: [128, 104], f: [100, 134], F: [104, 134] }, { p: [93, 77], t: 135, c: 9, h: [114, 134], f: [100, 134], F: [104, 134] }, { p: [96, 76], t: 70, c: 9, h: [128, 104], f: [100, 134], F: [104, 134] }], 'Roll the back down slowly, hands to the floor. Roll up again.');
  add('standing hip rotations', 'f', [[108, 77, -8], [100, 80, 0], [92, 77, 8], [100, 75, 0]].map(q => o(FR, { p: [q[0], q[1]], t: q[2], f: [84, 134], F: [116, 134], e: [q[0] - 28 + q[2] / 2, 58], h: [q[0] - 9, 72], E: [q[0] + 28 + q[2] / 2, 58], H: [q[0] + 9, 72] })), 'Hands on the hips. Make big circles with the hips. Change direction.', { d: .5, linear: 1 });
  add('wrist warmup', 'f', [[0, -4], [4, 0], [0, 4], [-4, 0]].map(q => o(FR, { e: [78, 62], E: [122, 62], h: [98 + q[0], 56 + q[1]], H: [102 + q[0], 56 + q[1]] })), 'Hands together in front of the chest. Make circles with the wrists.', { d: .35, linear: 1 });
  add('chest opener with rotations', 'f', both(o(FR, { h: [97, 52], e: [84, 54], H: [103, 52], E: [116, 54] }), o(FR, { h: [48, 30], H: [140, 46], E: [130, 42], t: -5 })), 'Hands together in front. Open one arm wide and turn the chest with it. Change sides.');
  add('deep side to side lunge', 'f', both(o({ p: [100, 88], t: 0, f: [66, 134], F: [134, 134] }, PRAY), { p: [74, 114], t: 6, f: [66, 134], F: [134, 134], h: [80, 92], H: [84, 92], e: [64, 94], E: [102, 96] }), 'Wide stance. Sink deep on one leg, the other leg stays straight. Change sides.', { d: 1.3 });
  add('active calf & hamstring stretch', 's', [{ p: [90, 78], t: 20, h: [106, 84], f: [122, 127], F: [88, 134] }, { p: [80, 81], t: 72, h: [126, 112], f: [122, 127], F: [88, 134] }], 'One heel forward, toes up, leg straight. Hips go back, hands go down to the foot. Change legs.');
  add('malasana squat', 'f', [[96, -3], [104, 3]].map(q => ({ p: [q[0], 116], t: q[1], f: [76, 134], F: [124, 134], k: [66, 110], K: [134, 110], h: [q[0] - 1, 96], H: [q[0] + 2, 96], e: [q[0] - 22, 102], E: [q[0] + 22, 102] })), 'Deep squat, heels down. Elbows push the knees out. Move slowly from side to side.', { d: 1.5 });
  add('overhead lat stretch', 'f', both(o(FR, { h: [98, 2], H: [102, 2], e: [84, 16], E: [116, 16] }), { p: [104, 77], t: -22, h: [60, 10], H: [62, 12], e: [66, 28], E: [88, 18], f: [91, 134], F: [109, 134] }), 'Arms over the head, hold one wrist. Lean to the side and pull long. Change sides.', { d: 1.5 });
  add('full lunge leg rolls', 's', [{ p: [82, 100], t: 25, h: [122, 100], f: [124, 134], K: [72, 133], F: [44, 133] }, { p: [102, 108], t: 8, h: [130, 106], f: [124, 134], K: [80, 133], F: [52, 133] }], 'Low lunge, back knee down. Roll the hips forward and back. Change legs.', { d: 1.3 });
  add('lunge with thoracic rotations', 's', [o(LOW, { H: [130, 134] }), o(LOW, { H: [130, 134], h: [128, 56], e: [126, 76] })], 'Deep lunge, one hand on the floor. Turn the chest and lift the other arm up. Change sides.', { d: 1.4 });
  add('90/90 flip hip mobility', 'f', [{ p: [100, 124], t: 0, h: [72, 134], H: [128, 134], e: [78, 112], E: [122, 112], k: [76, 112], f: [70, 134], K: [124, 112], F: [130, 134] }, { p: [100, 124], t: 4, h: [72, 134], H: [128, 134], e: [78, 112], E: [122, 112], k: [72, 130], f: [52, 134], K: [88, 126], F: [112, 134] }, { p: [100, 124], t: 0, h: [72, 134], H: [128, 134], e: [78, 112], E: [122, 112], k: [76, 112], f: [70, 134], K: [124, 112], F: [130, 134] }, { p: [100, 124], t: -4, h: [72, 134], H: [128, 134], e: [78, 112], E: [122, 112], k: [112, 126], f: [88, 134], K: [128, 130], F: [148, 134] }], 'Sit, feet wide, hands behind you. Drop both knees to one side, then to the other.');

  // legs, glutes
  add('bodyweight squat', 's', [ST, SQ], 'Hips go back and down, chest up, heels on the floor.');
  add('prisoner squat', 's', [o(ST, { h: 'hd' }), o(SQ, { h: 'hd' })], 'Hands behind the head, elbows wide. Squat with the chest up.');
  add('sumo squat', 'f', [o({ p: [100, 86], t: 0, f: [66, 134], F: [134, 134] }, PRAY), { p: [100, 106], t: 0, f: [66, 134], F: [134, 134], k: [64, 106], K: [136, 106], h: [98, 86], H: [102, 86], e: [80, 90], E: [120, 90] }], 'Wide feet, toes out. Go straight down, knees go over the toes.');
  add('side lunge', 'f', [FR, { p: [82, 106], t: 10, f: [70, 134], F: [136, 128], h: [92, 84], H: [98, 84], e: [74, 86], E: [114, 88] }], 'Step wide to the side, bend that knee, the other leg stays straight.');
  add('curtsey lunges', 'f', both(o(FR, PRAY), { p: [98, 98], t: 0, f: [90, 134], k: [80, 114], F: [66, 128], K: [94, 124], h: [96, 78], H: [100, 78], e: [78, 82], E: [118, 82] }), 'Step one leg back and across behind the other. Bend both knees.');
  add('5 oclock lunges', 's', [ST, LUNGE], 'Step back and a little out, to 5 o\'clock. Bend both knees, then stand up.');
  add('wall sit', 's', [{ p: [84, 105], t: 0, h: [104, 100], k: [113, 105], f: [113, 134], K: [115, 106], F: [116, 134] }, { p: [84, 106], t: 0, h: [104, 101], k: [113, 106], f: [113, 134], K: [115, 107], F: [116, 134] }], 'Back on the wall, knees at 90 degrees. Hold and breathe evenly.', { prop: 'wall', d: 1.6 });
  add('good mornings', 's', [o(ST, { h: 'hd' }), { p: [86, 78], t: 78, h: 'hd', f: [100, 134], F: [104, 134] }], 'Hands behind the head. Push the hips back, flat back, then stand up.', { d: 1.4 });
  add('glute bridge', 's', [SU, BR], 'On the back, feet on the floor. Lift the hips and squeeze, then go down.');
  add('glute bridge hold', 's', [BR, o(BR, { p: [92, 113] })], 'Lift the hips and hold them up. Squeeze and breathe evenly.', { d: 1.6 });
  add('donkey kicks', 's', [Q, o(Q, { k: [48, 96], f: [46, 67] })], 'On hands and knees. Push one heel up to the ceiling, knee bent. Change legs at half time.');
  const HY = { p: [100, 102], t: 0, tl: 9, h: [82, 133], H: [118, 133], e: [83, 112], E: [117, 112], k: [92, 133], f: [92, 130], K: [108, 133], F: [108, 130] };
  add('fire hydrants', 'f', [HY, o(HY, { p: [98, 102], K: [134, 96], F: [142, 120] })], 'On hands and knees (seen from behind). Lift the bent knee to the side. Change legs at half time.');
  const LIE = { p: [95, 124], t: -90, h: [24, 132], e: [38, 134], H: [78, 133], E: [66, 122], f: [153, 130], F: [153, 124] };
  add('side-lying leg raises', 'f', [LIE, o(LIE, { F: [142, 84] })], 'Lie on the side. Lift the top leg straight up, then lower it slowly. Change sides at half time.');
  add('pendulum hamstring stretch', 'f', both({ p: [100, 90], t: 180, tl: 24, f: [68, 134], F: [132, 134], h: [92, 134], H: [108, 134] }, { p: [103, 90], t: 218, tl: 28, f: [68, 134], F: [132, 134], h: [64, 130], H: [74, 132] }), 'Wide stance, fold down. Swing the body slowly from one foot to the other.', { d: 1.5 });

  // cardio
  const M1 = { p: [100, 76], t: 0, k: [126, 72], f: [124, 100], F: [100, 134], h: [84, 64], e: [88, 52], H: [118, 48], E: [108, 54] };
  add('high-knee march', 's', [M1, ST, swap(M1), ST], 'March on the spot, knees to hip height. No jump.', { d: .4, hold: 0 });
  add('step jacks', 'f', both(FR, { p: [92, 78], t: 0, f: [62, 132], F: [109, 134], h: [64, 6], H: [120, 6] }), 'Step one foot out and lift the arms. Step back. Change sides. No jump.', { d: .6 });
  add('skater steps', 'f', [{ p: [76, 88], t: 10, f: [72, 134], F: [52, 126], K: [84, 116], h: [56, 84], H: [92, 92], E: [108, 76] }, mir({ p: [76, 88], t: 10, f: [72, 134], F: [52, 126], K: [84, 116], h: [56, 84], H: [92, 92], E: [108, 76] })], 'Big step to the side, the other leg goes behind. Change sides. No jump.', { d: .9 });
  const G = { p: [98, 80], t: 6, f: [84, 134], F: [116, 134], h: [118, 42], e: [104, 56], H: [124, 40], E: [110, 56] };
  add('shadow boxing', 's', [G, o(G, { t: 12, h: [148, 38], e: [127, 40] }), G, o(G, { t: 12, H: [148, 38], E: [127, 40] })], 'Guard up, soft knees. Punch with the left and the right arm in turn.', { d: .4 });
  const SQD = { p: [82, 114], t: 62, h: [122, 134], f: [94, 134], F: [98, 134] };
  add('burpee walk', 's', [ST, SQD, { p: [98, 106], t: 72, h: [136, 134], f: [94, 132], F: [44, 131] }, PL, { p: [98, 106], t: 72, h: [136, 134], f: [94, 132], F: [44, 131] }, SQD], 'Squat, hands down, step back to a plank. Step in and stand up. No jump.', { d: .8 });

  // push
  add('kneeling push-ups', 's', [KP, KD], 'Knees on the floor, body in one line. Chest down to the floor, then push up.');
  add('kneeling diamond push up', 's', [o(KP, { h: [134, 134] }), o(KD, { h: [134, 134] })], 'Hands together below the chest, thumbs and fingers make a diamond. Elbows stay near the body.');
  const AR = { p: [100, 98], t: 0, tl: 5, nolegs: 1, h: [62, 134], H: [138, 134] };
  add('kneeling archer push-ups', 'f', both(o(AR, { p: [100, 106], e: [74, 118], E: [126, 118] }), o(AR, { p: [78, 124], h: [62, 134], e: [54, 120], E: [116, 127] })), 'Seen from the front, knees down. Wide hands. Go down to one hand, the other arm stays straight.');
  add('pseudo push ups', 's', [{ p: [111, 110], t: 69, h: [130, 134], f: [57, 131], F: [60, 131] }, { p: [114, 124], t: 82, h: [130, 134], f: [57, 131], F: [60, 131] }], 'Hands lower, near the waist, lean forward. Go down and push up. Knees down is easier.');
  add('wave push up', 's', [DD, { p: [100, 124], t: 84, h: [138, 133], f: [43, 131], F: [46, 131] }, o(CB, { p: [98, 126], h: [132, 134] })], 'Hips up, go down and forward close to the floor, chest up. Then push the hips up again.', { d: 1.1 });
  const RD = { p: [108, 118], t: -55, h: [70, 134], f: [150, 134], F: [153, 134] };
  add('reverse plank tricep dips', 's', [RD, o(RD, { p: [104, 128], t: -58 })], 'Hands behind you, hips off the floor. Bend the elbows, then push up.');

  // back
  add('superman', 's', [{ p: [95, 130], t: 90, h: [175, 132], f: [37, 132], F: [40, 131], pt: 1 }, { p: [95, 130], t: 74, c: -4, h: [168, 100], f: [39, 116], F: [42, 115], pt: 1 }], 'On the stomach. Lift the arms, the chest and the legs. Hold a moment, then go down.');
  add('table rows', 's', [{ p: [98, 115], t: -73, h: [62, 64], f: [155, 130], F: [157, 130] }, { p: [99, 100], t: -60, h: [62, 64], f: [151, 128], F: [153, 128] }], 'Under a strong table, hold the edge. Body straight, pull the chest to the edge.', { prop: 'table' });
  add('prone Y-T-W raises', 'f', [o(TOP, { h: [72, 14], H: [128, 14] }), o(TOP, { h: [48, 44], H: [152, 44] }), o(TOP, { e: [70, 56], h: [64, 36], E: [130, 56], H: [136, 36] })], 'On the stomach (seen from above). Lift the arms in a Y, then a T, then a W.', { top: 1, d: 1.2, hold: .5 });
  add('reverse snow angels', 'f', [TOP, o(TOP, { h: [48, 46], H: [152, 46] }), o(TOP, { h: [78, 6], H: [122, 6] }), o(TOP, { h: [48, 46], H: [152, 46] })], 'On the stomach (seen from above). Arms off the floor, slow big arcs from the hips to the head.', { top: 1, d: 1.1, linear: 1 });

  // core, lying
  const TB = { p: [100, 129], t: -90, h: [62, 88], H: [58, 88], k: [101, 100], f: [130, 101], K: [98, 100], F: [127, 99] };
  const DB1 = o(TB, { f: [157, 124], k: [129, 125], H: [21, 120] }), DB2 = o(TB, { F: [157, 124], K: [129, 125], h: [21, 120] });
  add('dead bug', 's', [TB, DB1, TB, DB2], 'On the back, lower back down. Opposite arm and leg go long. Change sides.');
  add('heel taps', 's', [o(SU, { t: -80, h: [112, 130], H: [92, 128] }), o(SU, { t: -80, h: [92, 130], H: [114, 130] })], 'On the back, shoulders up a little. Touch the heels with the hands, left and right.', { d: .7 });
  add('hollow body hold', 's', [{ p: [97, 130], t: -76, c: 5, h: [22, 96], f: [152, 114], F: [153, 112] }, { p: [97, 130], t: -75, c: 5, h: [22, 94], f: [152, 113], F: [153, 111] }], 'Lower back on the floor. Arms and legs long, off the floor. Hold and breathe.', { d: 1.5 });
  const WP = o(TOP, { p: [100, 92], h: [50, 56], H: [150, 56], k: [94, 106], f: [94, 114], K: [106, 106], F: [106, 114] });
  add('windshield wipers', 'f', both(WP, o(WP, { k: [74, 100], f: [48, 108], K: [78, 92], F: [50, 94] })), 'On the back (seen from above), arms wide, legs up. Lower the legs to one side, then the other.', { top: 1, d: 1.3 });
  const VB = { p: [92, 130], t: -42, h: 'hd', k: [84, 102], f: [112, 106], F: [146, 112] };
  add('v sit bicycles', 's', [VB, swap(o(VB, { H: 'hd' }))], 'Sit back, hands at the head. Bring one knee in, the other leg goes long. Change.', { d: .8 });
  add('sit up', 's', [o(SU, { h: 'hd' }), o(SU, { t: 12, c: 5, h: 'hd' })], 'On the back, knees bent. Sit up with the stomach, go down slowly.', { d: 1.3 });
  add('extended suitcase crunch', 's', [o(SL, { t: -84, h: [18, 118], f: [152, 122], F: [153, 120] }), { p: [95, 130], t: -22, c: 4, h: [118, 106], k: [104, 102], f: [128, 118], K: [106, 103], F: [131, 118] }], 'Lie long. Bring the knees and the chest together, then go long again.', { d: 1.2 });
  add('leg raises', 's', [o(SL, { f: [152, 124], F: [153, 122] }), o(SL, { f: [98, 73], F: [101, 73] })], 'On the back, legs straight. Lift them up, then lower them slowly. Lower back stays down.', { d: 1.4 });
  add('flutter kicks', 's', [o(SL, { f: [150, 112], F: [153, 126] }), o(SL, { f: [153, 126], F: [150, 112] })], 'On the back, legs straight and low. Small, fast kicks up and down.', { d: .35 });

  // core, plank
  add('elbow plank', 's', [EP, o(EP, { p: [100, 120] })], 'Elbows below the shoulders, body in one line. Hold and breathe evenly.', { d: 1.6 });
  const SP = { p: [101, 116], t: -71, e: [60, 134], h: [80, 134], H: [84, 50], f: [155, 131], F: [156, 125] };
  add('side plank', 'f', [SP, o(SP, { p: [101, 115] })], 'On one elbow, body in one line, hips up. Change sides at half time.', { d: 1.6 });
  add('airplane plank', 's', [PL, o(PL, { h: [106, 82], e: [123, 89] }), PL, o(PL, { H: [106, 82], E: [123, 89], h: [140, 134] })], 'High plank. Open one arm like a wing, then put it down. Change arms.');
  add('plank punches', 's', [PL, o(PL, { h: [180, 90] }), PL, o(PL, { H: [180, 90], h: [140, 134] })], 'High plank. Punch forward with one arm, hips stay still. Change arms.', { d: .7 });
  add('shoulder taps', 's', [PL, o(PL, { h: [144, 101], e: [131, 114] }), PL, o(PL, { H: [144, 101], E: [152, 114], h: [140, 134] })], 'High plank. Touch the opposite shoulder with one hand. Hips stay still.', { d: .7 });
  add('commando plank', 's', [EP, o(EP, { p: [102, 115], t: 75, h: [142, 134], e: [134, 119] }), PL, o(EP, { p: [102, 115], t: 75, H: [142, 134], E: [134, 119] })], 'From the elbows up to the hands, one arm at a time. Then go down again.', { d: .8 });
  add('spider + cross plank', 's', [PL, o(PL, { k: [125, 114], f: [100, 124] }), PL, o(PL, { K: [118, 126], F: [132, 130] })], 'High plank. Knee to the same elbow, then knee across to the other elbow. Change legs.', { d: .9 });
  const FOLD = { p: [92, 78], t: 132, h: [122, 133], f: [98, 134], F: [102, 134] };
  add('high plank walk out', 's', [ST, FOLD, { p: [100, 86], t: 112, h: [156, 134], f: [66, 132], F: [70, 132] }, PL, { p: [100, 86], t: 112, h: [156, 134], f: [66, 132], F: [70, 132] }, FOLD], 'Stand, hands to the floor, walk the hands out to a plank. Walk back and stand up.', { d: .9 });

  // core, standing
  add('wood chops', 'f', [{ p: [102, 78], t: 8, f: [80, 134], F: [120, 134], h: [142, 10], H: [146, 14], e: [126, 22], E: [134, 30] }, { p: [96, 92], t: -14, f: [80, 134], F: [120, 134], h: [62, 100], H: [66, 102], e: [64, 80], E: [86, 84] }], 'Hands together. Pull from high on one side to low on the other. Change sides at half time.', { d: .9 });
  const SC = o(FR, { h: 'hd', H: 'hd', e: [70, 24], E: [130, 24] });
  add('standing side crunch', 'f', both(SC, { p: [103, 76], t: -18, h: 'hd', H: 'hd', e: [64, 52], E: [120, 14], k: [70, 72], f: [78, 98], F: [109, 134] }), 'Hands at the head. Bring the knee up to the side, to the elbow. Change sides.', { d: .8 });
  add('bird dogs', 's', [Q, o(Q, { k: [47, 101], f: [18, 97], H: [153, 86], h: [114, 134] }), Q, o(Q, { K: [47, 101], F: [18, 97], h: [153, 86], H: [116, 134] })], 'On hands and knees. Opposite arm and leg go long. Hold a moment, then change.');

  // cooldown
  add('lizard lunge', 's', [LOW, o(LOW, { p: [90, 116], t: 72 })], 'Long lunge, both hands on the floor inside the front foot. Hips sink. Change sides.', { d: 1.8 });
  const F4 = { p: [100, 128], t: -90, K: [92, 100], F: [119, 94], k: [76, 112], f: [96, 98], h: [92, 112], H: [100, 108] };
  add('figure 4 stretch', 's', [F4, o(F4, { K: [87, 102], F: [114, 92], k: [72, 115], f: [91, 98], h: [88, 112], H: [96, 108] })], 'On the back, one ankle on the other knee. Pull the leg to the chest. Change sides.', { d: 1.8 });
  const KC = { p: [100, 128], t: -90, k: [84, 104], f: [110, 98], K: [86, 103], F: [113, 98], h: [90, 104] };
  add('knees to chest stretch', 's', [KC, o(KC, { k: [78, 109], f: [105, 99], K: [80, 108], F: [108, 99], h: [84, 108] })], 'On the back. Hug both knees to the chest and breathe.', { d: 1.8 });
  add('cobra', 's', [o(CB, { t: 62 }), CB], 'On the stomach, hands below the shoulders. Lift the chest, hips stay on the floor.', { d: 1.8 });
  const TW = o(TOP, { p: [100, 90], h: [50, 52], H: [150, 52] });
  add('spinal twist', 'f', [o(TW, { k: [72, 92], f: [62, 118], K: [74, 84], F: [50, 108] }), o(TW, { k: [71, 94], f: [61, 120], K: [73, 86], F: [49, 110] })], 'On the back (seen from above), arms wide. Both knees to one side, look to the other. Change sides.', { top: 1, d: 1.8 });
  const HF = { p: [90, 104], t: 0, h: [108, 92], f: [126, 134], K: [80, 133], F: [51, 133] };
  add('hip flexor stretch', 's', [HF, o(HF, { p: [100, 109], t: -4, h: [120, 100] })], 'One knee on the floor. Push the hips forward, chest up. Change sides.', { d: 1.8 });
  add('plank to downward dogs', 's', [o(PL, { h: [138, 133], f: [52, 131], F: [55, 131] }), o(DD, { f: [54, 131], F: [58, 131], p: [80, 80] })], 'From a high plank, push the hips up and back, heels down. Go back to the plank.', { d: 1.5 });
  add('cat to cow stretch', 's', [o(Q, { c: 13, hd: 45 }), o(Q, { c: -9, hd: -45 })], 'On hands and knees. Round the back up, then let it go down and look up.', { d: 1.6 });
  const CH = { p: [68, 116], t: 100, c: 4, h: [150, 133], k: [92, 133], f: [63, 133], K: [94, 133], F: [66, 133] };
  add("child's pose", 's', [CH, o(CH, { p: [67, 117], t: 102, h: [148, 133] })], 'Sit on the heels, arms long in front, head down. Breathe.', { d: 1.8 });
  const SH = { p: [72, 129], t: 12, h: [112, 112], f: [130, 132], F: [130, 130] };
  add('seated hamstring stretch', 's', [SH, o(SH, { t: 58, c: 4, h: [128, 122] })], 'Sit, legs straight. Reach to the feet with a long back.', { d: 1.8 });
  const SB = { p: [78, 129], t: 5, h: [108, 112], f: [116, 134], k: [102, 114], F: [119, 134], K: [105, 114] };
  add('seated lower back stretch', 's', [SB, o(SB, { t: 48, c: 12, h: [124, 128] })], 'Sit, knees bent. Round the back and let the body go forward. Breathe.', { d: 1.8 });

  /* ---- more base exercises ---- */
  const PD = { p: [102, 124], t: 83, h: [140, 134], f: [46, 131], F: [49, 131] };
  add('full push-up', 's', [PL, PD], 'Hands below the shoulders, body in one line. Chest down to the floor, then push up.');
  add('incline push-up', 's', [{ p: [104, 87], t: 40, h: [142, 95], f: [67, 131], F: [70, 131] }, { p: [111, 97], t: 52, h: [142, 95], f: [67, 131], F: [70, 131] }], 'Hands on a stable couch, table or step. Body in one line. The higher the hands, the easier.', { prop: 'bench' });
  add('split squat', 's', [{ p: [90, 82], t: 0, h: [93, 120], f: [116, 134], F: [58, 130] }, o(LUNGE, { F: [58, 130] })], 'One foot in front, one behind, feet stay there. Go straight down, then up. Change sides at half time.');
  add('single-leg glute bridge', 's', [o(SU, { F: [148, 100] }), o(BR, { F: [146, 85] })], 'On the back, one foot on the floor, the other leg long. Lift the hips. Change sides at half time.');
  add('calf raise', 's', [ST, o(ST, { p: [102, 69], h: [105, 108], f: [102, 127], F: [106, 127], ft: 48 })], 'Stand tall. Lift the heels slowly, then go down slowly. Hold a wall for balance. Stop if it hurts.');
  add('single-leg stand', 's', [o(ST, { k: [126, 73], f: [123, 101], h: [128, 62], H: [74, 62] }), o(ST, { k: [126, 71], f: [123, 99], h: [128, 60], H: [74, 64] })], 'Stand on one leg, the other knee up. Stay tall and still. Change sides at half time.', { d: 1.6 });
  add('feet-raised table rows', 's', [{ p: [100, 106], t: -87, h: [62, 64], f: [156, 108], F: [158, 108] }, { p: [103, 91], t: -78, h: [62, 64], f: [156, 108], F: [158, 108] }], 'Under a strong table, feet on a chair. Body straight, pull the chest to the edge.', { prop: 'tablebox' });
  const WK = { p: [100, 79], t: 3, f: [119, 133], F: [80, 130], h: [84, 110], H: [122, 108] };
  add('brisk walk', 's', [WK, ST, swap(WK), ST], 'Walk fast enough that you breathe deeper but can still speak. Outside, not in the timer.', { d: .4, hold: 0 });
  add('hip thrust', 's', [{ p: [82, 126], t: -43, h: [78, 122], f: [120, 134], F: [123, 134] }, { p: [95, 103], t: -83, h: [92, 99], f: [120, 134], F: [123, 134] }], 'Shoulders on a couch, feet on the floor. Lift the hips until the body is flat, squeeze, go down.', { prop: 'couch' });
  add('prayer pulse', 'f', [X['sumo squat'].k[1], o(X['sumo squat'].k[1], { p: [100, 99], h: [98, 79], H: [102, 79], e: [80, 83], E: [120, 83] })], 'Stay low in a wide squat, hands together. Small moves up and down.', { d: .7 });
  add('single leg push up', 's', [o(PL, { f: [46, 112] }), o(PD, { f: [44, 112] })], 'Push-up with one leg off the floor. Change legs at half time.');
  add('suitcase sit up', 's', [o(SU, { t: -84, h: [98, 122], k: [108, 104], f: [134, 114], K: [110, 105], F: [137, 115] }), X['extended suitcase crunch'].k[1]], 'On the back, knees bent, feet off the floor. Bring the chest to the knees, then go down.', { d: 1.2 });
  add('scissor kicks', 's', [o(SL, { f: [146, 102], F: [153, 127] }), o(SL, { f: [153, 127], F: [146, 102] })], 'On the back, legs straight. One leg up, one leg low, then change.', { d: .6 });
  add('elbow to knee bird dogs', 's', [o(Q, { k: [47, 101], f: [18, 97], H: [153, 86] }), o(Q, { p: [75, 103], k: [99, 118], f: [72, 126], E: [112, 114], H: [124, 103] })], 'On hands and knees. Opposite arm and leg long, then elbow and knee together. Change sides at half time.');
  /* ---- bar work: own coordinates, bar at y = 0, scaled to fit ---- */
  const hang = y => ({ p: [100, y + 40], t: 0, h: [80, 0], H: [120, 0], f: [95, y + 98], F: [105, y + 98] });
  const bar = (n, v, k, how, m) => add(n, v, k, how, o({ prop: 'bar' }, m || {}));
  bar('dead hang', 'f', [hang(39), o(hang(39), { p: [102, 79], f: [98, 137], F: [108, 137] })], 'Hang from the bar with straight arms. Breathe. Keep the feet on the floor or a chair to make it easier.', { d: 1.6 });
  bar('scapular pull', 'f', [hang(40), hang(34)], 'Hang with straight arms. Pull only the shoulders down, the body goes up a little. Arms stay straight.');
  bar('arch hang', 's', [{ p: [100, 79], t: 0, h: [100, 0], f: [98, 137], F: [101, 137] }, { p: [89, 76], t: 22, c: -6, h: [100, 0], f: [64, 124], F: [67, 125] }], 'Hang, pull the shoulders down and lift the chest to the bar. Arms stay straight.');
  bar('top hold', 'f', [hang(12), hang(13)], 'Step up so that the chin is above the bar. Hold there. Do not hold the breath.', { d: 1.6 });
  bar('negative pull-up', 'f', [hang(12), hang(39)], 'Step up so that the chin is above the bar. Go down as slowly as you can. Step up again.', { d: 1.8 });
  bar('band pull-up', 'f', [hang(39), hang(12)], 'A strong band on the bar, feet in the band. Pull the chin above the bar, go down slowly.', { band: 1 });
  bar('chin-up', 's', [{ p: [97, 79], t: 2, h: [102, 0], f: [94, 137], F: [97, 137] }, { p: [89, 51], t: 6, h: [102, 0], f: [84, 109], F: [87, 109] }], 'Palms to your face. Pull the chin above the bar, go down slowly.');
  bar('pull-up', 'f', [hang(39), hang(12)], 'Palms away from you. Start from straight arms, chin above the bar, go down slowly. Legs not crossed.');
  const SUP = { p: [100, 0], t: 0, h: [102, 0], f: [94, 57], F: [97, 57] }, DIP = { p: [92, 23], t: 21, h: [102, 0], f: [72, 72], F: [75, 73] };
  add('support hold', 's', [SUP, o(SUP, { p: [100, -1] })], 'On two bars, arms straight, shoulders down. Hold.', { prop: 'dip', d: 1.6 });
  add('negative dip', 's', [SUP, DIP], 'Start high with straight arms. Go down as slowly as you can. Step up again.', { prop: 'dip', d: 1.8 });
  add('dip', 's', [SUP, DIP], 'Go down until the upper arms are level, lean forward a little. Push up.', { prop: 'dip' });
  bar('hanging knee raise', 's', [{ p: [100, 79], t: 0, h: [100, 0], f: [101, 137], F: [104, 137] }, { p: [98, 79], t: 3, h: [100, 0], k: [125, 66], f: [123, 95], K: [127, 67], F: [126, 96] }], 'Hang. Lift the knees above the hips, go down slowly. Do not swing.');
  bar('hanging leg raise', 's', [{ p: [100, 79], t: 0, h: [100, 0], f: [101, 137], F: [104, 137] }, { p: [96, 79], t: 6, h: [100, 0], f: [153, 72], F: [153, 75] }], 'Hang. Lift the straight legs to hip height, go down slowly. Do not swing.');
  add('pike push-up', 's', [{ p: [78, 77], t: 133, h: [130, 133], f: [60, 131], F: [63, 131] }, { p: [86, 79], t: 147, h: [130, 133], f: [60, 131], F: [63, 131] }], 'Hips high. Bend the elbows, the head goes down in front of the hands. Push up.');
  bar('chest-to-bar pull-up', 'f', [hang(39), hang(2)], 'Pull higher than a pull-up, until the chest touches the bar. Go down slowly.');
  bar('explosive pull-up', 'f', [hang(39), hang(-3)], 'Pull up as fast and as high as you can. Go down with control.', { d: .6, hold: .4 });
  bar('weighted pull-up', 'f', [hang(39), hang(12)], 'A pull-up with extra weight on a belt or in a backpack. Start with very little.', { weight: 1 });
  bar('false grip hang', 'f', [hang(37), o(hang(37), { p: [102, 77], f: [98, 135], F: [108, 135] })], 'Wrists on top of the bar, hands bent over it. Hang with this grip.', { d: 1.6 });
  const MS = { p: [94, -1], t: 4, h: [100, 0], f: [84, 56], F: [87, 56] }, MD = { p: [88, 22], t: 25, h: [100, 0], f: [76, 78], F: [79, 79] };
  bar('straight bar dip', 's', [MS, MD], 'Above one bar, arms straight, hips at the bar. Go down until the chest is at the bar. Push up.');
  const MU = [{ p: [98, 79], t: 2, h: [100, 0], f: [96, 137], F: [99, 137] }, { p: [80, 44], t: 5, h: [100, 0], f: [84, 101], F: [87, 101] }, { p: [80, 24], t: 38, h: [100, 0], f: [74, 81], F: [77, 81] }, MS];
  const loop = k => k.concat([k[2], k[1]]);
  bar('jumping muscle-up', 's', loop([{ p: [94, 66], t: 5, h: [100, 0], f: [92, 114], F: [95, 114] }, MU[1], MU[2], MS]), 'Stand on a box. Jump, pull the bar to the hips, chest over the bar, push up.', { box: 1, d: .7 });
  bar('negative muscle-up', 's', loop(MU), 'Start above the bar. Go down slowly: dip, chest behind the bar, hang. Step up again.', { d: 1.2 });
  bar('strict muscle-up', 's', loop(MU), 'No swing. Pull high, chest over the bar, then push up to straight arms.', { d: .9 });

  /* ---- solver ---- */
  const lerp = (a, b, u) => a + (b - a) * u, mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  function ik(a, b, L, side) { // returns [middle joint, end]
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .001;
    if (d <= 2 * L && d > (typeof side === 'string' ? 1.74 : 1.88) * L) return [mix(a, b, .5), b]; // almost long: draw it straight
    if (d > 2 * L) { b = [a[0] + dx / d * 2 * L, a[1] + dy / d * 2 * L]; return [mix(a, b, .5), b]; }
    const h = Math.sqrt(Math.max(0, L * L - d * d / 4)), n = [dy / d, -dx / d], m = mix(a, b, .5);
    const c1 = [m[0] + n[0] * h, m[1] + n[1] * h], c2 = [m[0] - n[0] * h, m[1] - n[1] * h];
    if (side === 'out-') return [c1[0] < c2[0] ? c1 : c2, b];
    if (side === 'out+') return [c1[0] > c2[0] ? c1 : c2, b];
    return [side > 0 ? c1 : c2, b];
  }
  function solve(v, q) {
    const rad = (q.t || 0) * Math.PI / 180, u = [Math.sin(rad), -Math.cos(rad)], r = [-u[1], u[0]]; // u up the spine, r to the front/right
    const tl = q.tl || TORSO, s = [q.p[0] + u[0] * tl, q.p[1] + u[1] * tl], J = { p: q.p, s, u, r, c: q.c || 0, pt: q.pt || 0, ft: q.ft || 0, nolegs: q.nolegs };
    const ha = rad + ((q.hd || 0) * Math.PI / 180) + (q.c || 0) * .02, hu = [Math.sin(ha), -Math.cos(ha)];
    J.head = [s[0] + hu[0] * HEAD, s[1] + hu[1] * HEAD];
    const limb = (root, end, mid, L, side) => {
      if (mid) return [root, mid, end];
      const k = ik(root, end, L, side); return [root, k[0], k[1]];
    };
    const off = (c, w) => [c[0] + r[0] * w, c[1] + r[1] * w];
    const f = v === 'f';
    const hand = (x, sgn) => x === 'hd' ? (f ? [J.head[0] + r[0] * sgn * 8, J.head[1] + r[1] * sgn * 8] : [J.head[0] - r[0] * 7, J.head[1] - r[1] * 7]) : x;
    const sh1 = f ? off(s, -12) : s, sh2 = f ? off(s, 12) : s, h1 = f ? off(q.p, -6) : q.p, h2 = f ? off(q.p, 6) : q.p;
    const H = q.H || (q.h === 'hd' ? 'hd' : [q.h[0] + 2, q.h[1] - 1]), E = q.E || (q.e && !q.H ? [q.e[0] + 2, q.e[1] - 1] : null);
    const Fq = q.F || [q.f ? q.f[0] + 3 : 0, q.f ? q.f[1] : 0];
        J.a1 = limb(sh1, hand(q.h, -1), q.e, ARM, f ? 'out-' : -1);
    J.a2 = limb(sh2, hand(H, 1), E, ARM, f ? 'out+' : -1);
    if (!q.nolegs) { J.l1 = limb(h1, q.f, q.k, LEG, f ? 'out-' : 1); J.l2 = limb(h2, Fq, q.K, LEG, f ? 'out+' : 1); }
    J.sh = [sh1, sh2]; J.hp = [h1, h2];
    return J;
  }
  // Between two key poses: solve both, then blend limb angles so that the limbs keep their length.
  function blend(A, B, u, floor) {
    const ang = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * u; };
    const seg = (r, a0, a1, b0, b1) => {
      const va = [a1[0] - a0[0], a1[1] - a0[1]], vb = [b1[0] - b0[0], b1[1] - b0[1]];
      const l = lerp(Math.hypot(...va), Math.hypot(...vb), u), t = ang(Math.atan2(va[1], va[0]), Math.atan2(vb[1], vb[0]));
      return [r[0] + Math.cos(t) * l, r[1] + Math.sin(t) * l];
    };
    const J = { nolegs: A.nolegs, c: lerp(A.c, B.c, u), pt: A.pt && B.pt, ft: lerp(A.ft, B.ft, u) };
    J.p = mix(A.p, B.p, u); J.s = seg(J.p, A.p, A.s, B.p, B.s); J.head = seg(J.s, A.s, A.head, B.s, B.head);
    const d = [J.s[0] - J.p[0], J.s[1] - J.p[1]], l = Math.hypot(...d) || 1; J.u = [d[0] / l, d[1] / l]; J.r = [-J.u[1], J.u[0]];
    const off = k => [0, 1].map(i => mix(A[k][i], B[k][i], u));
    J.sh = off('sh'); J.hp = off('hp');
    const limb = (k, root, L) => {
      // Contact with the floor (or any fixed point): keep the end still and calculate the joint between.
      const a = A[k], b = B[k], still = Math.hypot(a[2][0] - b[2][0], a[2][1] - b[2][1]) < 6;
      if (still) {
        const end = mix(a[2], b[2], u), mid = mix(a[1], b[1], u);
        const m = Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]) < 3 ? mid : bend(root, end, mid, L);
        return [root, m, end];
      }
      const mid = seg(root, a[0], a[1], b[0], b[1]); return [root, mid, seg(mid, a[1], a[2], b[1], b[2])];
    };
    J.a1 = limb('a1', J.sh[0], ARM); J.a2 = limb('a2', J.sh[1], ARM);
    if (!A.nolegs) { J.l1 = limb('l1', J.hp[0], LEG); J.l2 = limb('l2', J.hp[1], LEG); }
    if (floor) ['a1', 'a2', 'l1', 'l2'].forEach(k => { if (J[k]) J[k] = J[k].map(q => [q[0], Math.min(q[1], 135)]); });
    return J;
  }
  function bend(a, b, near, L) {
    const c0 = mix(a, b, .5);
    if (Math.hypot(c0[0] - near[0], c0[1] - near[1]) < 3) return near; // straight in both key poses
    const x = ik(a, b, L, 1)[0], y = ik(a, b, L, -1)[0];
    const dx = Math.hypot(x[0] - near[0], x[1] - near[1]), dy = Math.hypot(y[0] - near[0], y[1] - near[1]);
    const c = dx < dy ? x : y; return Math.min(dx, dy) < 9 ? c : near;
  }

  /* ---- drawing ---- */
  const n1 = x => x.toFixed(1), pt = a => n1(a[0]) + ' ' + n1(a[1]);
  const NEAR = '#e8ecf1', FAR = '#7d8896', BODY = '#9be15d';
  function svg(def, J) {
    const line = (pts, w, c) => '<path d="M' + pts.map(pt).join('L') + '" stroke="' + c + '" stroke-width="' + w + '"/>';
    const f = def.v === 'f', air = def.prop === 'bar' || def.prop === 'dip', GR = '#3a4552';
    const leg = (l, c) => {
      let s = line([l[0], l[1]], 10, c) + line([l[1], l[2]], 8, c);
      if (!f) { // foot: forward from the shin, or long when pointed
        const d = [l[2][0] - l[1][0], l[2][1] - l[1][1]], m = Math.hypot(...d) || 1, a = J.ft * Math.PI / 180, w = J.pt ? [d[0] / m, d[1] / m] : J.ft ? [Math.cos(a), Math.sin(a)] : [d[1] / m, -d[0] / m];
        s += line([l[2], [l[2][0] + w[0] * 9, Math.min(air ? 999 : 135, l[2][1] + w[1] * 9)]], 6, c);
      }
      return s;
    };
    const arm = (a, c) => line([a[0], a[1]], 7, c) + line([a[1], a[2]], 6, c);
    let g = '';
    if (def.top) g += '<rect x="66" y="2" width="68" height="147" rx="8" fill="#232a33"/>';
    else if (!air || def.prop === 'dip' || def.box) g += '<path d="M8 139.5H192" stroke="#3a4552" stroke-width="3"/>';
    if (def.prop === 'wall') g += '<path d="M72 20V139" stroke="#3a4552" stroke-width="6"/>';
    const rect = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + GR + '"/>';
    if (def.prop === 'bench') g += rect(134, 99, 56, 39);
    if (def.prop === 'couch') g += rect(8, 106, 50, 32);
    if (def.prop === 'tablebox') g += rect(146, 115, 30, 23);
    if (def.box) g += rect(74, 119, 46, 19);
    if (def.prop === 'dip') g += '<path d="M62 3H146M70 3V138M138 3V138" stroke="' + GR + '" stroke-width="6"/>';
    if (def.prop === 'bar') g += f ? '<path d="M40 0H160" stroke="#8b95a3" stroke-width="6"/>' : '<circle cx="100" cy="0" r="5" fill="#8b95a3"/>';
    if (def.band) g += '<path d="M100 0L' + pt(J.l1[2]) + 'M100 0L' + pt(J.l2[2]) + '" stroke="#5aa9ff" stroke-width="3"/>';
    if (def.prop === 'table' || def.prop === 'tablebox') g += '<path d="M62 60H192M186 60V138" stroke="#3a4552" stroke-width="6"/>';
    const head = '<circle cx="' + n1(J.head[0]) + '" cy="' + n1(J.head[1]) + '" r="9" fill="' + NEAR + '"/>';
    if (f) {
      const body = '<path d="M' + [J.sh[0], J.sh[1], J.hp[1], J.hp[0]].map(pt).join('L') + 'Z" fill="' + BODY + '" stroke="' + BODY + '" stroke-width="8"/>';
      g += (J.nolegs ? '' : leg(J.l1, NEAR) + leg(J.l2, NEAR)) + line([J.s, J.head], 7, NEAR) + body + arm(J.a1, NEAR) + arm(J.a2, NEAR) + head;
    } else {
      const m = [(J.p[0] + J.s[0]) / 2 - J.r[0] * J.c, (J.p[1] + J.s[1]) / 2 - J.r[1] * J.c];
      g += arm(J.a2, FAR) + leg(J.l2, FAR) + line([J.s, J.head], 7, NEAR) +
        '<path d="M' + pt(J.p) + 'Q' + pt(m) + ' ' + pt(J.s) + '" stroke="' + BODY + '" stroke-width="16"/>' + leg(J.l1, NEAR) + head + arm(J.a1, NEAR);
    }
    if (def.weight) g += '<circle cx="' + n1(J.p[0]) + '" cy="' + n1(J.p[1] + 24) + '" r="10" fill="#5aa9ff"/>';
    if (def.prop === 'bar' && !f) g += '<circle cx="100" cy="0" r="5" fill="#8b95a3"/>';
    if (air) g = '<g transform="translate(30 47) scale(.69)">' + g + '</g>';
    return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + g + '</g>';
  }
  function frame(name, sec) {
    const def = X[name]; if (!def) return '';
    if (!def.J) def.J = def.k.map(q => solve(def.v, q));
    const n = def.J.length, hold = def.hold !== undefined ? def.hold : def.linear ? 0 : def.d * .25, per = def.d + hold;
    const x = (sec % (per * n)) / per, i = Math.floor(x);
    let u = Math.min(1, (x - i) * per / def.d);
    if (!def.linear) u = u * u * (3 - 2 * u);
    return svg(def, blend(def.J[i], def.J[(i + 1) % n], u, !def.top && def.prop !== 'bar' && def.prop !== 'dip'));
  }
  let raf = 0, cur = null, t0 = 0, last = 0;
  function play(el, name) { // one figure at a time; call again with the same values is free
    if (cur && cur.el === el && cur.name === name && el.firstChild) return;
    cur = X[name] ? { el, name } : null; t0 = performance.now(); last = 0; cancelAnimationFrame(raf);
    el.innerHTML = '';
    if (!cur) return;
    const loop = t => {
      if (!cur || !cur.el.isConnected) { cur = null; return; }
      if (t - last > 30) { last = t; cur.el.innerHTML = '<svg viewBox="0 0 200 150" aria-hidden="true">' + frame(cur.name, Math.max(0, t - t0) / 1000) + '</svg>'; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  function stop() { cancelAnimationFrame(raf); if (cur) cur.el.innerHTML = ''; cur = null; }
  return { play, stop, frame, has: n => !!X[n], how: n => X[n] ? X[n].how : '', names: () => Object.keys(X), def: n => X[n] };
})();
if (typeof module !== 'undefined') module.exports = Figures;
