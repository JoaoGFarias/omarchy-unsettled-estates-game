// ---- Estate 4: a house that Ivo knows ------------------------------------------------------------------------------------------------
// His own. Twenty years ago, on his first form, he wrote his name in the column for the dead, and his mother's in the one
// for the living. It is why every house puts him out on the step.
export const OWN = {
  id: 'own', life: { who: 'ivo', trade: 'executor', matter: 'farewell', manner: 'dry', secret: 'form' }, mercy: true, view: { x: 22, z: 15.6, yaw: 3.1, high: 1.5, pitch: 0.02 },
  says: { estate: 'estate4', paper: 'form', decide: 'decide4', rung: 'rung4', done: 'done4', title: 'doneTitle4', sound: 'bell', back: 'aimBack4', settle: 'aimSettle4', locked: { mothersKey: 'lockedMother', archiveKey: 'lockedArchive' } },
  rows: [
    '###########################',
    '#SSSSSSS#MMMMMMM#BBBBBBBBB#',
    '#SSSSSSS#MMMMMMM#BBBBBBBBB#',
    '#SSSSSSS5MMMMMMM8BBBBBBBBB#',
    '#SSSSSSS#MMMMMMM#BBBBBBBBB#',
    '#SSSSSSS#MMMMMMM#BBBBBBBBB#',
    '####2#######4#######3######',
    '#HHHHHHHHHHHHHHHHHHHHHHHHH#',
    '#HHHHHHHHHHHHHHHHHHHHHHHHH#',
    '####6#######1#######7######',
    '#KKKKKKK###PPP###RRRRRRRRR#',
    '#KKKKKKK###PPP###RRRRRRRRR#',
    '#KKKKKKK###PPP###RRRRRRRRR#',
    '#KKKKKKK#########RRRRRRRRR#',
    '#KKKKKKK#########RRRRRRRRR#',
    '###########################',
  ],
  rooms: {
    P: { name: 'doorstep', high: 4.2, wall: 'stone', floor: 'flags', ceil: 'earth' }, H: { name: 'hall', high: 3.2, wall: 'panel', floor: 'runner', ceil: 'beams' }, K: { name: 'kitchen', high: 3, wall: 'tile', floor: 'flags', ceil: 'beams' }, S: { name: 'study', high: 3.2, wall: 'panel', floor: 'boards', ceil: 'beams' },
    B: { name: 'ivosRoom', high: 2.9, wall: 'plaster', floor: 'boards', ceil: 'plain' }, M: { name: 'mothersRoom', high: 3.2, wall: 'paper', floor: 'boards', ceil: 'plain' }, R: { name: 'records', high: 2.8, wall: 'stone', floor: 'flags', ceil: 'vault' },
  },
  doors: { 1: { kind: 'plain' }, 2: { kind: 'plain' }, 3: { kind: 'plain' }, 4: { kind: 'key', needs: 'mothersKey' }, 5: { kind: 'bolt', from: 'M' }, 6: { kind: 'plain' }, 7: { kind: 'key', needs: 'archiveKey' }, 8: { kind: 'bolt', from: 'M' } },
  start: [12, 11], face: 'n',
  settle: { at: 'register', needs: ['form', 'pen'], ways: ['putRight', 'letStand'] },
  things: [
    { id: 'stairs', look: 'stairs', at: [12, 12], face: 's', block: true, tells: 'tStairs', after: 'tStairs', exit: true }, { id: 'writ4', look: 'notice', at: [11, 10], face: 'w', tells: 'tWrit4', clue: true }, { look: 'boots', at: [13, 10], face: 'e' },
    { id: 'register', look: 'guestBook', at: [15, 7], face: 'n', block: true, tells: 'tRegister', after: 'tRegisterAfter', clue: true }, { id: 'coats4', look: 'coats', at: [9, 7], face: 'n', tells: 'tCoats4' }, { look: 'tallClock', at: [1, 7], face: 'w', block: true }, { look: 'window', at: [25, 8], face: 'e' }, { look: 'picture', at: [16, 8], face: 's' }, { look: 'picture', at: [7, 8], face: 's' }, { look: 'planter', at: [25, 7], face: 'n', block: true },
    { id: 'tea', look: 'stove', at: [1, 12], face: 'w', block: true, tells: 'tTea', heals: 40, clue: true }, { id: 'todo', look: 'slate', at: [7, 11], face: 'e', tells: 'tTodo', clue: true }, { look: 'worktable', at: [4, 12], face: 'e', block: true }, { look: 'dresser', at: [2, 14], face: 's', block: true }, { look: 'sink', at: [5, 14], face: 's', block: true }, { look: 'sacks', at: [7, 14], face: 's', block: true },
    { id: 'cases', look: 'desk', at: [4, 2], face: 's', block: true, tells: 'tCases', clue: true }, { id: 'drawer', look: 'nightstand', at: [7, 1], face: 'n', block: true, tells: 'tDrawer', gives: ['mothersKey'] }, { look: 'shelves', at: [1, 2], face: 'w', block: true }, { look: 'shelves', at: [1, 3], face: 'w', block: true }, { look: 'shelves', at: [1, 4], face: 'w', block: true }, { look: 'hearth', at: [3, 5], face: 's', block: true },
    { id: 'ownBed', look: 'bed', at: [24, 1], face: 'n', block: true, tells: 'tOwnBed' }, { id: 'suit', look: 'wardrobe', at: [18, 1], face: 'n', block: true, tells: 'tSuit' }, { id: 'archiveHook', look: 'keyHook', loose: 'key', at: [25, 4], face: 'e', tells: 'tArchiveHook', gives: ['archiveKey'] }, { look: 'washstand', at: [23, 5], face: 's', block: true }, { look: 'window', at: [25, 3], face: 'e' }, { look: 'nightstand', at: [22, 1], face: 'n', block: true },
    { id: 'mothersChair', look: 'armchair', at: [11, 1], face: 'n', block: true, tells: 'tMothersChair', after: 'tMothersChairAfter', clue: true }, { id: 'penStand', look: 'nightstand', at: [14, 1], face: 'n', block: true, tells: 'tPenStand', gives: ['pen'], clue: true }, { look: 'window', at: [12, 1], face: 'n' }, { look: 'bed', at: [9, 5], face: 's', block: true }, { look: 'patch', at: [15, 1], face: 'e' }, { look: 'dresser', at: [14, 5], face: 's', block: true },
    { id: 'firstForm', look: 'desk', at: [21, 13], face: 's', block: true, tells: 'tFirstForm', gives: ['form'], clue: true }, { id: 'rules', look: 'notice', at: [17, 12], face: 'w', tells: 'tRules', clue: true }, { id: 'threeFiles', look: 'strongbox', at: [25, 12], face: 'e', block: true, tells: 'tThreeFiles' }, { look: 'rack', at: [19, 11], face: 'n', block: true }, { look: 'rack', at: [23, 11], face: 'n', block: true }, { look: 'shelves', at: [18, 14], face: 's', block: true }, { look: 'shelves', at: [24, 14], face: 's', block: true },
  ],
  foes: [{ kind: 'coat', at: [6, 7], round: [[3, 8]] }, { kind: 'stool', at: [6, 12], round: [[3, 13]] }, { kind: 'stool', at: [20, 4], round: [[23, 3]] }, { kind: 'coat', at: [19, 7], round: [[23, 8]] }, { kind: 'stool', at: [6, 4], round: [[3, 4]] }, { kind: 'coat', at: [21, 11], round: [[24, 13]] }, { kind: 'stool', at: [18, 13], round: [[21, 10]] }],
  lamps: [
    { at: [12, 12], power: 1.5, hue: 'day', high: 3.6, look: 'none' }, { at: [12, 7], power: 0.8, hue: 'lamp', high: 2.4, look: 'wheel' }, { at: [4, 8], power: 0.5, hue: 'lamp', high: 2, look: 'wheel' }, { at: [21, 8], power: 0.5, hue: 'lamp', high: 2, look: 'wheel' }, { at: [1, 12], power: 1.2, hue: 'fire', high: 0.5, off: [0.7, 0], look: 'none' }, { at: [4, 12], power: 0.7, hue: 'lamp', high: 1.2, look: 'candle' },
    { at: [3, 5], power: 1.6, hue: 'fire', high: 0.6, off: [0, -0.4], look: 'none' }, { at: [4, 2], power: 0.7, hue: 'lamp', high: 1.2, off: [0.5, 0.2], look: 'candle' }, { at: [22, 1], power: 0.7, hue: 'lamp', high: 1, off: [0, -0.6], look: 'candle' }, { at: [12, 3], power: 1.2, hue: 'day', high: 3, look: 'none' }, { at: [21, 13], power: 0.8, hue: 'lamp', high: 1.2, off: [0.5, 0.2], look: 'candle' }, { at: [21, 10], power: 0.4, hue: 'lamp', high: 2, look: 'wheel' },
  ],
};
