// The estates in their order: the next one comes when the one before it is settled. What was decided is kept as { house: way }.

// What was kept, without anything that is not a house and one of its two ways, or that comes after a gap.
export function settledIn(data, houses) {
  const book = {};
  for (const { id, settle } of houses) {
    if (!settle.ways.includes(data?.[id])) break;
    book[id] = data[id];
  }
  return book;
}

export const openIn = (book, houses) => houses.filter((_, i) => i === 0 || houses[i - 1].id in book);
// Where to go on: the house asked for if it is open, or else the first that is still to be settled, or else the first of all.
export function houseFor(asked, book, houses) {
  const open = openIn(book, houses);
  return open.find(h => h.id === asked) ?? open.find(h => !(h.id in book)) ?? houses[0];
}

// After a house: the one that this opened, or else the same again.
export const afterHouse = (id, book, houses) => openIn(book, houses).find(h => !(h.id in book))?.id ?? id;
