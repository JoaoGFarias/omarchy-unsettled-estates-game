// ---- Estate 3: the Borrower's House ------------------------------------------------------------------------------------------------
// Tilda Marsh saved other people's things from a flood and was called a thief for it. Every room is locked with somebody
// else's key, and each key hangs in the room before. The last room is her own, and there is nothing in it.
export const BORROWED = {
  id: 'borrowed', life: { who: 'tilda', trade: 'none', matter: 'blame', manner: 'proud', secret: 'list' }, mercy: true, view: { x: 34.5, z: 32, yaw: -2.1, high: 1.5, pitch: 0.03 },
  says: { estate: 'estate3', paper: 'list', decide: 'decide3', rung: 'rung3', done: 'done3', sound: 'wake', back: 'aimBack3', settle: 'aimSettle3', locked: { millerKey: 'lockedMiller', widowKey: 'lockedWidow', bakerKey: 'lockedBaker', ownKey: 'lockedOwn' } },
  rows: [
    '###############################',
    '#VVVVVVV#WWWWWWW#YYYYYYY#ZZZZZ#',
    '#VVVVVVV#WWWWWWW#YYYYYYY#ZZZZZ#',
    '#VVVVVVV#WWWWWWW#YYYYYYY#ZZZZZ#',
    '#VVVVVVV9WWWWWWW#YYYYYYY0ZZZZZ#',
    '#VVVVVVV#WWWWWWW#YYYYYYY#ZZZZZ#',
    '#VVVVVVV#WWWWWWW#YYYYYYY#ZZZZZ#',
    '####1#######2#######3######4###',
    '#CCCCCCCCCCCCCCCCCCCCCCCCCCCCC#',
    '#CCCCCCCCCCCCCCCCCCCCCCCCCCCCC#',
    '#####5#########6########7######',
    '#JJJJJJJJJJ#EEEEEEE#MMMMMMMMMM#',
    '#JJJJJJJJJJ#EEEEEEE#MMMMMMMMMM#',
    '#JJJJJJJJJJ#EEEEEEE#MMMMMMMMMM#',
    '#JJJJJJJJJJ#EEEEEEE#MMMMMMMMMM#',
    '#JJJJJJJJJJ#EEEEEEE#MMMMMMMMMM#',
    '###############8###############',
    '##############PPP##############',
    '##############PPP##############',
    '##############PPP##############',
    '###############################',
  ],
  rooms: {
    P: { name: 'doorstep', high: 4.2, wall: 'stone', floor: 'flags', ceil: 'earth' }, E: { name: 'hall', high: 3.6, wall: 'panel', floor: 'boards', ceil: 'beams' }, C: { name: 'longPassage', high: 2.8, wall: 'plaster', floor: 'boards', ceil: 'plain' },
    J: { name: 'spoonRoom', high: 3.2, wall: 'plaster', floor: 'boards', ceil: 'beams' }, V: { name: 'jamKitchen', high: 3.2, wall: 'tile', floor: 'flags', ceil: 'beams' }, Y: { name: 'highRoom', high: 3.4, wall: 'plaster', floor: 'boards', ceil: 'beams' },
    M: { name: 'cradleRoom', high: 3, wall: 'paper', floor: 'boards', ceil: 'beams' }, W: { name: 'stoneRoom', high: 3.4, wall: 'stone', floor: 'flags', ceil: 'vault' }, Z: { name: 'tildasRoom', high: 2.7, wall: 'plaster', floor: 'boards', ceil: 'plain' },
  },
  doors: { 8: { kind: 'plain' }, 6: { kind: 'plain' }, 5: { kind: 'plain' }, 1: { kind: 'plain' }, 3: { kind: 'key', needs: 'millerKey' }, 7: { kind: 'key', needs: 'widowKey' }, 2: { kind: 'key', needs: 'bakerKey' }, 4: { kind: 'key', needs: 'ownKey' }, 9: { kind: 'bolt', from: 'W' }, 0: { kind: 'bolt', from: 'Z' } },
  start: [15, 18], face: 'n',
  settle: { at: 'askBook', needs: ['list'], ways: ['readList', 'bringBack'] },
  things: [
    { id: 'stairs', look: 'stairs', at: [15, 19], face: 's', block: true, tells: 'tStairs', after: 'tStairs', exit: true }, { id: 'writ3', look: 'notice', at: [14, 17], face: 'w', tells: 'tWrit3', clue: true }, { look: 'sacks', at: [16, 17], face: 'e', block: true },
    // The hall
    { id: 'askBook', look: 'guestBook', at: [17, 11], face: 'n', block: true, tells: 'tAskBook', after: 'tAskBookAfter', clue: true }, { id: 'coats3', look: 'coats', at: [12, 13], face: 'w', tells: 'tCoats3' }, { look: 'cabinet', at: [18, 14], face: 'e', block: true }, { look: 'boots', at: [12, 15], face: 's' }, { look: 'settee', at: [13, 11], face: 'n', block: true }, { look: 'tallClock', at: [18, 12], face: 'e', block: true },
    // The passage
    ...[3, 9, 17, 23].map(x => ({ look: 'picture', at: [x, 9], face: 's' })), { look: 'planter', at: [1, 8], face: 'w', block: true }, { look: 'cabinet', at: [29, 9], face: 'e', block: true }, { look: 'mantelClocks', at: [14, 8], face: 'n', block: true },
    // Spoons, and the miller's key
    { id: 'spoons', look: 'cabinet', at: [3, 15], face: 's', block: true, tells: 'tSpoons' }, { id: 'millerHook', look: 'keyHook', loose: 'key', at: [1, 13], face: 'w', tells: 'tMillerHook', gives: ['millerKey'], clue: true }, { look: 'cabinet', at: [6, 15], face: 's', block: true }, { look: 'shelves', at: [10, 12], face: 'e', block: true }, { look: 'shelves', at: [10, 13], face: 'e', block: true }, { look: 'rack', at: [7, 13], face: 'n', block: true }, { look: 'sacks', at: [10, 15], face: 's', block: true }, { look: 'pans', at: [4, 12], face: 'w' },
    // Jam, and toys
    { id: 'jam', look: 'stove', at: [1, 4], face: 'w', block: true, tells: 'tJam', heals: 40 }, { id: 'toys', look: 'shelves', at: [6, 1], face: 'n', block: true, tells: 'tToys', clue: true }, { look: 'dresser', at: [2, 1], face: 'n', block: true }, { look: 'dresser', at: [3, 1], face: 'n', block: true }, { look: 'worktable', at: [4, 4], face: 'e', block: true }, { look: 'barrel', at: [1, 6], face: 'n', block: true }, { look: 'barrel', at: [2, 6], face: 'n', block: true },
    // What stands above the water line
    { id: 'waterLine', look: 'chalk', at: [20, 1], face: 'n', tells: 'tWaterLine', clue: true }, { id: 'parish', look: 'guestBook', at: [23, 2], face: 'e', block: true, tells: 'tParish', clue: true }, { id: 'widowHook', look: 'keyHook', loose: 'key', at: [17, 3], face: 'w', tells: 'tWidowHook', gives: ['widowKey'] }, { look: 'rack', at: [19, 3], face: 'n', block: true }, { look: 'rack', at: [21, 5], face: 'n', block: true }, { look: 'shelves', at: [17, 1], face: 'n', block: true }, { look: 'shelves', at: [22, 1], face: 'n', block: true }, { look: 'laidTable', at: [18, 6], face: 's', block: true },
    // The cradle, and the oars
    { id: 'cradle', look: 'cradle', at: [27, 12], face: 'n', block: true, tells: 'tCradle', clue: true }, { id: 'oars', look: 'oars', at: [20, 14], face: 'w', block: true, tells: 'tOars', clue: true }, { id: 'bakerHook', look: 'keyHook', loose: 'key', at: [29, 14], face: 'e', tells: 'tBakerHook', gives: ['bakerKey'] }, { look: 'wardrobe', at: [21, 15], face: 's', block: true }, { look: 'wardrobe', at: [26, 15], face: 's', block: true }, { look: 'armchair', at: [28, 11], face: 'n', block: true }, { look: 'nightstand', at: [29, 11], face: 'n', block: true },
    // The stones, the church clock, and a key without a label
    { id: 'stones', look: 'strongbox', at: [15, 2], face: 'e', block: true, tells: 'tStones', clue: true }, { id: 'churchClock', look: 'tallClock', at: [11, 1], face: 'n', block: true, tells: 'tChurchClock' }, { id: 'ownHook', look: 'keyHook', loose: 'key', at: [9, 2], face: 'w', tells: 'tOwnHook', gives: ['ownKey'] }, { look: 'barrel', at: [15, 6], face: 'n', block: true }, { look: 'barrel', at: [14, 6], face: 'n', block: true }, { look: 'rack', at: [12, 4], face: 'n', block: true },
    // All the rest of the one thousand one hundred and six, wherever there was room
    ...[[12, 12, 'w'], [12, 14, 'w'], [18, 13, 'e'], [17, 15, 's'], [10, 8, 'n'], [22, 8, 'n'], [2, 11, 'n'], [4, 11, 'n'], [7, 11, 'n'], [8, 11, 'n'], [10, 15, 's'], [1, 15, 's'], [7, 2, 'e'], [7, 6, 's'], [1, 3, 'w'], [17, 5, 'w'], [23, 6, 's'], [22, 1, 'n'], [17, 1, 'n'], [20, 12, 'w'], [22, 11, 'n'], [26, 11, 'n'], [23, 15, 's'], [29, 13, 'e'], [12, 1, 'n'], [13, 1, 'n']].map(([x, y, face]) => ({ look: 'hoard', at: [x, y], face, block: true })),
    // Her own room
    { id: 'emptyRoom', look: 'bed', at: [29, 2], face: 'e', block: true, tells: 'tEmptyRoom', clue: true }, { id: 'listStand', look: 'nightstand', at: [27, 1], face: 'n', block: true, tells: 'tListStand', gives: ['list'], clue: true },
  ],
  foes: [
    { kind: 'stool', at: [14, 14], round: [[16, 13]] }, { kind: 'coat', at: [7, 9], round: [[2, 9], [12, 9]] }, { kind: 'stool', at: [5, 14], round: [[8, 14]] }, { kind: 'coat', at: [6, 5], round: [[3, 3]] }, { kind: 'stool', at: [22, 4], round: [[19, 5]] },
    { kind: 'coat', at: [24, 14], round: [[27, 14]] }, { kind: 'stool', at: [25, 8], round: [[20, 9]] }, { kind: 'coat', at: [13, 5], round: [[10, 5]] }, { kind: 'stool', at: [10, 3], round: [[14, 3]] },
  ],
  lamps: [
    { at: [15, 19], power: 1.5, hue: 'day', high: 3.6, look: 'none' }, { at: [15, 13], power: 0.9, hue: 'lamp', high: 2.6, look: 'wheel' }, { at: [5, 8], power: 0.5, hue: 'lamp', high: 2, off: [0, -0.7], look: 'candle' }, { at: [15, 9], power: 0.6, hue: 'lamp', high: 2, look: 'wheel' }, { at: [26, 8], power: 0.45, hue: 'lamp', high: 2, look: 'wheel' },
    { at: [5, 13], power: 0.8, hue: 'lamp', high: 2.2, look: 'wheel' }, { at: [1, 4], power: 1.3, hue: 'fire', high: 0.5, off: [0.7, 0], look: 'none' }, { at: [4, 4], power: 0.7, hue: 'lamp', high: 1.2, look: 'candle' }, { at: [20, 4], power: 0.8, hue: 'lamp', high: 2.3, look: 'wheel' }, { at: [18, 6], power: 0.7, hue: 'lamp', high: 1.35, look: 'none' },
    { at: [22, 13], power: 0.7, hue: 'lamp', high: 1.2, look: 'candle' }, { at: [29, 11], power: 0.6, hue: 'lamp', high: 1, off: [0, -0.6], look: 'candle' }, { at: [12, 4], power: 0.8, hue: 'lamp', high: 1.85, look: 'candle' }, { at: [27, 4], power: 1.1, hue: 'day', high: 2.5, look: 'none' },
  ],
};
