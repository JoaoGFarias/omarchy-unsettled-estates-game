// ---- Estate 2: the Halved House ----------------------------------------------------------------------------------------------------
// Two brothers, hatters, one wall and thirty years. Every door between the halves is bolted from the far side, so the way
// leads once all round the house, and each bolt drawn makes it shorter.
export const HALVED = {
  id: 'halved', life: { who: 'aldo', trade: 'hatter', matter: 'quarrel', manner: 'proud', secret: 'note' }, mercy: true, view: { x: 25.2, z: 30, yaw: -2.2, high: 1.5, pitch: 0.03 },
  says: { estate: 'estate2', paper: 'fathersNote', decide: 'decide2', rung: 'rung2', done: 'done2', sound: 'found', back: 'aimBack2', settle: 'aimSettle2', locked: { aldosKey: 'lockedAldo', hatKey: 'lockedHat' } },
  rows: [
    '#############################',
    '#BBBBBBBBB#NNNNNNN#DDDDDDDDD#',
    '#BBBBBBBBB#NNNNNNN#DDDDDDDDD#',
    '#BBBBBBBBB6NNNNNNN5DDDDDDDDD#',
    '#BBBBBBBBB#NNNNNNN#DDDDDDDDD#',
    '####7########9########4######',
    '#KKKKKKKKK#XXXXXXX#QQQQQQQQQ#',
    '#KKKKKKKKK#XXXXXXX#QQQQQQQQQ#',
    '#KKKKKKKKK#XXXXXXX#QQQQQQQQQ#',
    '#KKKKKKKKK#XXXXXXX#QQQQQQQQQ#',
    '####8########0########3######',
    '#LLLLLLLLL#SSSSSSS#RRRRRRRRR#',
    '#LLLLLLLLL#SSSSSSS#RRRRRRRRR#',
    '#LLLLLLLLL2SSSSSSS1RRRRRRRRR#',
    '#LLLLLLLLL#SSSSSSS#RRRRRRRRR#',
    '#LLLLLLLLL#SSSSSSS#RRRRRRRRR#',
    '#############a###############',
    '############PPP##############',
    '############PPP##############',
    '############PPP##############',
    '#############################',
  ],
  rooms: {
    P: { name: 'doorstep', high: 4.2, wall: 'stone', floor: 'flags', ceil: 'earth' }, S: { name: 'hatShop', high: 4.3, wall: 'panel', floor: 'boards', ceil: 'beams' },
    R: { name: 'rightParlour', high: 3, wall: 'panel', floor: 'boards', ceil: 'plain' }, Q: { name: 'rightKitchen', high: 3, wall: 'tile', floor: 'flags', ceil: 'beams' }, D: { name: 'bertilsRoom', high: 2.9, wall: 'plaster', floor: 'boards', ceil: 'beams' },
    N: { name: 'landing', high: 3.4, wall: 'plaster', floor: 'runner', ceil: 'plain' }, X: { name: 'middleRoom', high: 3.8, wall: 'paper', floor: 'boards', ceil: 'beams' },
    B: { name: 'aldosRoom', high: 2.9, wall: 'paper', floor: 'boards', ceil: 'beams' }, K: { name: 'leftKitchen', high: 3, wall: 'tile', floor: 'flags', ceil: 'beams' }, L: { name: 'leftParlour', high: 3, wall: 'paper', floor: 'boards', ceil: 'plain' },
  },
  doors: { a: { kind: 'plain' }, 1: { kind: 'plain' }, 2: { kind: 'bolt', from: 'L' }, 3: { kind: 'plain' }, 4: { kind: 'plain' }, 5: { kind: 'plain' }, 6: { kind: 'key', needs: 'aldosKey' }, 7: { kind: 'plain' }, 8: { kind: 'plain' }, 9: { kind: 'key', needs: 'hatKey' }, 0: { kind: 'bolt', from: 'X' } },
  start: [13, 18], face: 'n',
  settle: { at: 'hooks', needs: ['fathersHat', 'fathersNote'], ways: ['askedFirst', 'nobodyAsked'] },
  things: [
    { id: 'stairs', look: 'stairs', at: [13, 19], face: 's', block: true, tells: 'tStairs', after: 'tStairs', exit: true }, { id: 'writ2', look: 'notice', at: [12, 17], face: 'w', tells: 'tWrit2', clue: true }, { look: 'sign', at: [13, 17], face: 'n' },
    // The shop, which both of them kept
    { id: 'hooks', look: 'hatHooks', at: [13, 11], face: 'n', tells: 'tHooks', after: 'tHooksAfter', clue: true }, { id: 'ledgers', look: 'guestBook', at: [16, 11], face: 'n', block: true, tells: 'tLedgers', clue: true }, { look: 'shelves', at: [11, 15], face: 's', block: true }, { look: 'shelves', at: [16, 15], face: 's', block: true }, { look: 'shelves', at: [11, 11], face: 'w', block: true },
    { id: 'line', look: 'chalk', at: [17, 15], face: 'e', tells: 'tLine', clue: true }, { look: 'table', at: [12, 13], face: 's', block: true }, { look: 'settee', at: [17, 11], face: 'e', block: true },
    // Bertil's half
    { id: 'rightChair', look: 'armchair', at: [19, 15], face: 'w', block: true, tells: 'tRightChair', clue: true }, { id: 'complaints', look: 'desk', at: [24, 12], face: 's', block: true, tells: 'tComplaints' }, { look: 'hearth', at: [27, 13], face: 'e', block: true }, { look: 'window', at: [24, 15], face: 's' }, { look: 'picture', at: [21, 15], face: 's' }, { look: 'shelves', at: [27, 11], face: 'e', block: true }, { look: 'planter', at: [27, 15], face: 's', block: true },
    { id: 'stew', look: 'stove', at: [27, 8], face: 'e', block: true, tells: 'tStew', heals: 40 }, { id: 'cups', look: 'dresser', at: [25, 6], face: 'n', block: true, tells: 'tCups' }, { look: 'worktable', at: [23, 7], face: 'e', block: true }, { look: 'sink', at: [19, 9], face: 's', block: true }, { look: 'sacks', at: [27, 6], face: 'n', block: true }, { look: 'pans', at: [23, 7], face: 'w' },
    { id: 'spareKey', look: 'strongbox', at: [27, 1], face: 'n', block: true, tells: 'tSpareKey', gives: ['aldosKey'], clue: true }, { id: 'knocks', look: 'bed', at: [20, 1], face: 'n', block: true, tells: 'tKnocks', clue: true }, { look: 'wardrobe', at: [24, 1], face: 'n', block: true }, { look: 'washstand', at: [26, 4], face: 's', block: true }, { look: 'window', at: [27, 3], face: 'e' },
    // Between the halves
    { id: 'stairRule', look: 'slate', at: [14, 1], face: 'n', tells: 'tStairRule' }, { look: 'planter', at: [11, 1], face: 'n', block: true }, { look: 'planter', at: [17, 1], face: 'n', block: true }, { look: 'picture', at: [12, 4], face: 's' }, { look: 'cabinet', at: [16, 4], face: 's', block: true },
    { id: 'hatbox', look: 'keepsake', at: [14, 8], face: 'n', block: true, tells: 'tHatbox', gives: ['fathersHat', 'fathersNote'], clue: true }, { look: 'wallClocks', at: [11, 8], face: 'w' }, { look: 'shelves', at: [17, 7], face: 'e', block: true }, { look: 'shelves', at: [17, 8], face: 'e', block: true }, { look: 'patch', at: [11, 7], face: 'w' },
    // Aldo's half
    { id: 'replies', look: 'bed', at: [8, 1], face: 'n', block: true, tells: 'tReplies', clue: true }, { id: 'presents', look: 'wardrobe', at: [4, 1], face: 'n', block: true, tells: 'tPresents', clue: true }, { look: 'nightstand', at: [6, 1], face: 'n', block: true }, { look: 'washstand', at: [2, 4], face: 's', block: true }, { look: 'window', at: [1, 3], face: 'w' },
    { id: 'menu', look: 'slate', at: [6, 6], face: 'n', tells: 'tMenu' }, { look: 'stove', at: [1, 8], face: 'w', block: true }, { look: 'dresser', at: [2, 6], face: 'n', block: true }, { look: 'worktable', at: [5, 8], face: 'e', block: true }, { look: 'sink', at: [8, 9], face: 's', block: true }, { look: 'barrel', at: [1, 9], face: 'n', block: true },
    { id: 'leftChair', look: 'armchair', at: [9, 15], face: 'e', block: true, tells: 'tLeftChair', clue: true }, { id: 'diary', look: 'desk', at: [4, 12], face: 's', block: true, tells: 'tDiary', clue: true }, { id: 'hatHook', look: 'keyHook', loose: 'key', at: [1, 14], face: 'w', tells: 'tHatHook', gives: ['hatKey'] }, { look: 'hearth', at: [1, 12], face: 'w', block: true }, { look: 'window', at: [5, 15], face: 's' }, { look: 'shelves', at: [1, 15], face: 's', block: true }, { look: 'picture', at: [7, 15], face: 's' },
  ],
  foes: [
    { kind: 'stool', at: [25, 14], round: [[22, 14]] }, { kind: 'coat', at: [21, 8], round: [[25, 8]] }, { kind: 'stool', at: [22, 3], round: [[25, 3]] }, { kind: 'coat', at: [14, 3], round: [[12, 2], [16, 2]] },
    { kind: 'stool', at: [3, 3], round: [[7, 3]] }, { kind: 'coat', at: [3, 8], round: [[7, 7]] }, { kind: 'stool', at: [6, 14], round: [[3, 14]] }, { kind: 'stool', at: [12, 9], round: [[15, 9]] },
  ],
  lamps: [
    { at: [13, 19], power: 1.5, hue: 'day', high: 3.6, look: 'none' }, { at: [14, 13], power: 1, hue: 'lamp', high: 3, look: 'wheel' }, { at: [16, 11], power: 0.6, hue: 'lamp', high: 1.3, off: [0.2, 0.3], look: 'candle' },
    { at: [27, 13], power: 1.6, hue: 'fire', high: 0.6, off: [-0.4, 0], look: 'none' }, { at: [24, 12], power: 0.7, hue: 'lamp', high: 1.2, off: [0.5, 0.2], look: 'candle' }, { at: [27, 8], power: 1.1, hue: 'fire', high: 0.5, off: [-0.7, 0], look: 'none' }, { at: [23, 7], power: 0.6, hue: 'lamp', high: 1.2, look: 'candle' },
    { at: [24, 3], power: 0.7, hue: 'lamp', high: 2, look: 'wheel' }, { at: [14, 2], power: 0.7, hue: 'lamp', high: 2.4, look: 'wheel' }, { at: [14, 8], power: 0.9, hue: 'lamp', high: 1.08, off: [-0.29, -0.14], look: 'candle' }, { at: [13, 7], power: 0.7, hue: 'day', high: 3.6, look: 'none' },
    { at: [6, 1], power: 0.7, hue: 'lamp', high: 1, off: [0, -0.6], look: 'candle' }, { at: [1, 8], power: 1.1, hue: 'fire', high: 0.5, off: [0.7, 0], look: 'none' }, { at: [5, 8], power: 0.6, hue: 'lamp', high: 1.2, look: 'candle' }, { at: [1, 12], power: 1.6, hue: 'fire', high: 0.6, off: [0.4, 0], look: 'none' }, { at: [4, 12], power: 0.7, hue: 'lamp', high: 1.2, off: [0.5, 0.2], look: 'candle' },
  ],
};
