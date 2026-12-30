// Works out whether side-by-side road tiles form one wide road.
// "x" roads run along the grid's x axis (lanes stacked in y), "y" roads the other way.

export type HasRoad = (x: number, y: number) => boolean;

export interface Corridor {
  axis: 'x' | 'y';
  width: number;    // tiles side by side, 2 or more
  position: number; // this tile's place across the road, counted from the low-coordinate side
}

const MIN_LENGTH = 5; // shorter side-by-side pieces are just stubs or city blocks
const MAX_WIDTH = 4;  // anything wider is a paved block, not a road

function findCorridor(hasRoad: HasRoad, x: number, y: number, axis: 'x' | 'y'): Corridor | null {
  const at = (along: number, across: number) =>
    axis === 'x' ? hasRoad(x + along, y + across) : hasRoad(x + across, y + along);

  // Is there a long enough stretch, including this tile, where both rows are road?
  const runsBeside = (across: number) => {
    let length = 1;
    if (!at(0, across)) return false;
    for (let a = -1; a > -MIN_LENGTH && at(a, 0) && at(a, across); a--) length++;
    for (let a = 1; a < MIN_LENGTH && at(a, 0) && at(a, across); a++) length++;
    return length >= MIN_LENGTH;
  };

  let before = 0;
  let after = 0;
  while (before < MAX_WIDTH && at(0, -(before + 1)) && runsBeside(-(before + 1))) before++;
  while (after < MAX_WIDTH && at(0, after + 1) && runsBeside(after + 1)) after++;

  const width = before + after + 1;
  return width >= 2 && width <= MAX_WIDTH ? { axis, width, position: before } : null;
}

/** The wide road this tile belongs to, or null for an ordinary road (or where two wide roads cross). */
export function getCorridor(hasRoad: HasRoad, x: number, y: number): Corridor | null {
  if (!hasRoad(x, y)) return null;
  const alongX = findCorridor(hasRoad, x, y, 'x');
  const alongY = findCorridor(hasRoad, x, y, 'y');
  if (alongX && alongY) return null;
  return alongX ?? alongY;
}

/** Whether traffic meets here: somewhere for lights, crosswalks and stopping cars. */
export function isJunction(hasRoad: HasRoad, x: number, y: number): boolean {
  if (!hasRoad(x, y)) return false;
  const corridor = getCorridor(hasRoad, x, y);

  if (!corridor) {
    const links = [hasRoad(x - 1, y), hasRoad(x + 1, y), hasRoad(x, y - 1), hasRoad(x, y + 1)];
    return links.filter(Boolean).length >= 3;
  }

  // On a wide road, only a road joining from outside its own lanes counts
  const { axis, width, position } = corridor;
  const sideRoad = (across: number) => (axis === 'x' ? hasRoad(x, y + across) : hasRoad(x + across, y));
  return sideRoad(-position - 1) || sideRoad(width - position);
}
