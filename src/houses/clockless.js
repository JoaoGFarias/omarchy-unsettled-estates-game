// ---- Estate 1: the Clockless Inn, made by hand ---------------------------------------------------------------------------
// Berta Lumm kept an inn at Sollen Ferry. Forty-one years ago her brother Joss went over the river for one night and said
// he would be back before she closed. She took down every clock and never closed. (The rows are laid out so that the
// ways form a loop: taproom, kitchen, cellar, the room of clocks, and a bolted door back.)
export const CLOCKLESS = {
  id: 'clockless', life: { who: 'berta', trade: 'innkeeper', matter: 'promise', manner: 'generous', secret: 'letter' }, mercy: true, view: { x: 24.2, z: 25.4, yaw: -0.42, high: 1.5, pitch: 0.03 },
  says: { estate: 'estate', paper: 'letter', decide: 'decide', rung: 'bellRung', done: 'settledSays', sound: 'bell', back: 'aimBack', settle: 'aimBell', locked: { cellarKey: 'lockedCellar' } },
  rows: [
    '#############################',
    '#########ZZZZZZ########BBBBB#',
    '#LLLLLLL#ZZZZZZ#####CC#BBBBB#',
    '#LLLLLLL#ZZZZZZ#####CC7BBBBB#',
    '#LLLLLLL4ZZZZZZ#####CC#BBBBB#',
    '#LLLLLLL#ZZZZZZ#####CC#BBBBB#',
    '#LLLLLLL####5#######CC#######',
    '#LLLLLLL#TTTTTTTTTT#CC#GGGGG#',
    '####3####TTTTTTTTTT#CC#GGGGG#',
    '#KKKKKKK#TTTTTTTTTT#CC8GGGGG#',
    '#KKKKKKK#TTTTTTTTTT6CC#GGGGG#',
    '#KKKKKKK2TTTTTTTTTT#CC#######',
    '#KKKKKKK#TTTTTTTTTT#CC#OOOOO#',
    '#KKKKKKK#TTTTTTTTTT#CC9OOOOO#',
    '#############1######CC#OOOOO#',
    '############PPP#####CC#OOOOO#',
    '############PPP##############',
    '############PPP##############',
    '############PPP##############',
    '#############################',
  ],
  rooms: {
    P: { name: 'doorstep', high: 4.2, wall: 'stone', floor: 'flags', ceil: 'earth' }, T: { name: 'taproom', high: 4.3, wall: 'panel', floor: 'boards', ceil: 'beams' },
    K: { name: 'kitchen', high: 3.3, wall: 'tile', floor: 'flags', ceil: 'beams' }, L: { name: 'cellar', high: 2.9, wall: 'stone', floor: 'flags', ceil: 'vault' },
    Z: { name: 'clockRoom', high: 5.6, wall: 'plaster', floor: 'boards', ceil: 'beams' }, C: { name: 'passage', high: 2.8, wall: 'paper', floor: 'runner', ceil: 'plain' },
    G: { name: 'guestRoom', high: 2.8, wall: 'paper', floor: 'boards', ceil: 'plain' }, O: { name: 'office', high: 2.8, wall: 'panel', floor: 'boards', ceil: 'plain' },
    B: { name: 'bertasRoom', high: 3, wall: 'paper', floor: 'boards', ceil: 'beams' },
  },
  doors: { 1: { kind: 'plain' }, 2: { kind: 'plain' }, 3: { kind: 'key', needs: 'cellarKey' }, 4: { kind: 'plain' }, 5: { kind: 'bolt', from: 'Z' }, 6: { kind: 'plain' }, 7: { kind: 'plain' }, 8: { kind: 'plain' }, 9: { kind: 'plain' } },
  start: [13, 17], face: 'n',
  settle: { at: 'bell', needs: ['clapper', 'letter'], ways: ['readOut', 'layDown'] },
  things: [
    // The doorstep
    { id: 'stairs', look: 'stairs', at: [13, 18], face: 's', block: true, tells: 'tStairs', after: 'tStairs', exit: true },
    { id: 'writ', look: 'notice', at: [12, 16], face: 'w', tells: 'tWrit', clue: true }, { look: 'boots', at: [14, 15], face: 'e' }, { look: 'sign', at: [13, 15], face: 'n' },
    // The taproom
    { id: 'bell', look: 'bell', at: [13, 8], face: 'n', block: true, tells: 'tBell', after: 'tBellAfter', clue: true },
    ...[14, 15, 16, 17].map(x => ({ look: 'counter', at: [x, 8], face: 'n', block: true })), ...[14, 15, 16, 17].map(x => ({ look: 'bottles', at: [x, 7], face: 'n' })),
    { look: 'hearth', at: [9, 9], face: 'w', block: true }, { look: 'settee', at: [9, 7], face: 'n', block: true },
    { id: 'place', look: 'laidTable', at: [17, 12], face: 's', block: true, tells: 'tPlace', after: 'tPlaceAfter', clue: true }, { look: 'window', at: [17, 13], face: 's' }, { look: 'window', at: [15, 13], face: 's' }, { look: 'window', at: [11, 13], face: 's' },
    ...[[11, 9], [11, 12], [14, 11], [16, 10]].map(at => ({ look: 'table', at, face: 's', block: true })), { look: 'coats', at: [10, 13], face: 's' },
    { id: 'patch', look: 'patch', at: [10, 7], face: 'n', tells: 'tPatch', after: 'tPatchAfter' }, { id: 'board', look: 'slate', at: [18, 8], face: 'e', tells: 'tSlate', after: 'tSlateAfter' },
    // The kitchen
    { id: 'soup', look: 'stove', at: [1, 11], face: 'w', block: true, tells: 'tSoup', heals: 40 }, { look: 'worktable', at: [3, 11], face: 'e', block: true }, { look: 'worktable', at: [4, 11], face: 'e', block: true },
    { look: 'dresser', at: [1, 9], face: 'n', block: true }, { look: 'dresser', at: [2, 9], face: 'n', block: true }, { look: 'sink', at: [6, 13], face: 's', block: true }, { look: 'pans', at: [3, 11], face: 'w' }, { look: 'sacks', at: [1, 13], face: 's', block: true },
    // The cellar
    ...[[1, 2], [2, 2], [1, 3], [7, 2], [1, 7], [7, 7], [7, 6]].map(at => ({ look: 'barrel', at, face: 'n', block: true })), { look: 'rack', at: [3, 4], face: 'n', block: true }, { look: 'rack', at: [5, 5], face: 'n', block: true },
    { id: 'chalk', look: 'chalk', at: [4, 2], face: 'n', tells: 'tChalk', clue: true },
    // The room of clocks
    { id: 'keepsake', look: 'keepsake', at: [11, 2], face: 'n', block: true, tells: 'tKeepsake', gives: ['clapper', 'letter'], clue: true },
    { id: 'clocks', look: 'tallClock', at: [14, 3], face: 'e', block: true, tells: 'tClocks', after: 'tClocksAfter', clue: true }, ...[[14, 1, 'e'], [14, 5, 'e'], [9, 1, 'w'], [9, 2, 'w']].map(([x, y, face]) => ({ look: 'tallClock', at: [x, y], face, block: true })),
    ...[[10, 1], [11, 1], [12, 1], [13, 1]].map(at => ({ look: 'wallClocks', at, face: 'n' })), { look: 'wallClocks', at: [10, 5], face: 's' }, { look: 'wallClocks', at: [14, 4], face: 'e' }, { look: 'mantelClocks', at: [9, 5], face: 's', block: true },
    // The passage, and what is off it
    { id: 'boots', look: 'cabinet', at: [20, 2], face: 'n', block: true, tells: 'tLost' }, { look: 'numbers', at: [21, 8], face: 'e' },
    ...[[20, 5], [20, 13]].map(at => ({ look: 'picture', at, face: 'w' })), { look: 'planter', at: [21, 15], face: 's', block: true },
    { id: 'guests', look: 'guestBook', at: [27, 10], face: 'e', block: true, tells: 'tGuests' }, { look: 'bed', papers: true, at: [25, 7], face: 'n', block: true, long: true }, { look: 'nightstand', at: [24, 7], face: 'n', block: true }, { look: 'washstand', at: [23, 10], face: 's', block: true }, { look: 'window', at: [27, 8], face: 'e' },
    { id: 'ledger', look: 'desk', at: [25, 13], face: 's', block: true, tells: 'tLedger', clue: true }, { id: 'till', look: 'strongbox', at: [27, 15], face: 'e', block: true, tells: 'tTill', clue: true }, { look: 'shelves', at: [27, 12], face: 'e', block: true }, { look: 'shelves', at: [27, 13], face: 'e', block: true }, { look: 'shelves', at: [24, 15], face: 's', block: true }, { look: 'patch', at: [25, 12], face: 'n' },
    { id: 'chair', look: 'armchair', at: [25, 2], face: 'n', block: true, tells: 'tChair', after: 'tChairAfter', clue: true }, { look: 'window', at: [25, 1], face: 'n' }, { look: 'bed', slept: true, at: [27, 2], face: 'e', block: true }, { id: 'key', look: 'keyHook', at: [27, 4], face: 'e', tells: 'tKey', gives: ['cellarKey'] }, { look: 'wardrobe', at: [23, 1], face: 'n', block: true }, { look: 'patch', at: [24, 5], face: 's' },
  ],
  foes: [
    { kind: 'stool', at: [20, 5], round: [[21, 11]] }, { kind: 'coat', at: [26, 4], round: [[24, 2]] }, { kind: 'coat', at: [6, 10], round: [[2, 12], [6, 12]] },
    { kind: 'stool', at: [2, 5], round: [[4, 6]] }, { kind: 'stool', at: [6, 3], round: [[3, 2]] }, { kind: 'coat', at: [4, 3], round: [[6, 6]] },
  ],
  lamps: [
    { at: [13, 18], power: 1.5, hue: 'day', high: 3.6, look: 'none' }, { at: [12, 15], power: 0.5, hue: 'lamp', high: 2.1, off: [-0.7, 0], look: 'bracket' },
    { at: [9, 9], power: 1.7, hue: 'fire', high: 0.6, off: [0.4, 0], look: 'none' }, { at: [17, 12], power: 1.1, hue: 'lamp', high: 1.35, look: 'none' }, { at: [13, 10], power: 0.8, hue: 'lamp', high: 3, look: 'wheel' }, { at: [15, 8], power: 0.6, hue: 'lamp', high: 1.35, off: [0, -0.1], look: 'candle' },
    { at: [1, 11], power: 1.1, hue: 'fire', high: 0.5, off: [0.7, 0], look: 'none' }, { at: [4, 11], power: 0.7, hue: 'lamp', high: 1.2, look: 'candle' },
    { at: [5, 5], power: 0.7, hue: 'lamp', high: 1.85, look: 'candle' }, { at: [11, 2], power: 0.8, hue: 'lamp', high: 1.08, off: [-0.29, -0.14], look: 'candle' }, { at: [12, 4], power: 0.9, hue: 'day', high: 5, look: 'none' },
    { at: [21, 4], power: 0.45, hue: 'lamp', high: 2, off: [0.75, 0], look: 'bracket' }, { at: [21, 13], power: 0.45, hue: 'lamp', high: 2, off: [0.75, -1], look: 'bracket' }, { at: [21, 9], power: 0.25, hue: 'lamp', high: 2, off: [0.75, 1], look: 'bracket' },
    { at: [25, 13], power: 0.9, hue: 'lamp', high: 1.2, off: [0.5, 0.2], look: 'candle' }, { at: [24, 7], power: 0.6, hue: 'lamp', high: 1, look: 'candle' }, { at: [27, 1], power: 0.6, hue: 'lamp', high: 1.2, off: [0, 0.4], look: 'candle' },
  ],
};
