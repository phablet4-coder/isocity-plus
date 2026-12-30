// Starting maps shaped like real metro areas.
// These are simplified, hand-drawn outlines, not survey data.
// Coordinates run 0..100 on a square: x goes east, y goes south.

type Point = [number, number];

interface WaterFeature {
  /** Label drawn on the map. Leave out for unlabeled water. */
  name?: string;
  label?: Point;
  /** A filled area of water. */
  area?: Point[];
  /** A river: a line with a width. Keep it narrow enough to bridge (10 tiles). */
  river?: Point[];
  width?: number;
}

export interface CityMap {
  id: string;
  name: string;
  water: WaterFeature[];
  /** Land drawn back on top of the water. */
  islands: Point[][];
  neighbors: { north: string; south: string; east: string; west: string };
}

export const CITY_MAP_SIZES = [70, 100, 140];
export const DEFAULT_CITY_MAP_SIZE = 100;

const box = (x: number, y: number, rx: number, ry: number): Point[] => [
  [x - rx, y], [x - rx / 2, y - ry], [x + rx / 2, y - ry], [x + rx, y], [x + rx / 2, y + ry], [x - rx / 2, y + ry],
];

export const CITY_MAPS: CityMap[] = [
  {
    id: 'nyc',
    name: 'New York City',
    neighbors: { north: 'Yonkers', south: 'Monmouth', east: 'Nassau', west: 'Newark' },
    water: [
      { name: 'Hudson River', label: [55, 20], river: [[63, -2], [57, 16], [52, 27], [47, 40], [43, 53]], width: 5 },
      { name: 'East River', label: [54, 43], river: [[45, 52], [53, 47], [55, 40], [60, 33], [72, 29], [83, 29]], width: 3.5 },
      { river: [[60, 33], [57, 28], [58, 23], [53, 18]], width: 2.5 }, // Harlem River
      { name: 'Long Island Sound', label: [88, 21], area: [[80, 29], [86, 21], [92, 13], [101, 5], [101, 26], [92, 30], [83, 33]] },
      { name: 'Upper Bay', label: [41, 61], area: [[42, 49], [48, 52], [46, 58], [47, 64], [45, 70], [39, 70], [34, 68], [36, 61], [40, 55]] },
      { name: 'Newark Bay', label: [24, 61], area: [[24, 55], [29, 55], [26, 68], [20, 69]] },
      { river: [[22, 68], [30, 66], [37, 66]], width: 2.5 }, // Kill Van Kull
      { river: [[22, 68], [11, 76], [9, 87], [13, 96]], width: 2.5 }, // Arthur Kill
      { river: [[26, 56], [27, 40], [22, 28], [20, -2]], width: 2.2 }, // Passaic River
      { river: [[42, 68], [44, 76]], width: 5 }, // The Narrows
      { name: 'Lower Bay', label: [55, 90], area: [[42, 73], [48, 79], [58, 82], [70, 84], [101, 80], [101, 101], [10, 101], [13, 95], [20, 94], [30, 85], [38, 77]] },
      { name: 'Jamaica Bay', label: [76, 68], area: [[69, 65], [78, 61], [85, 65], [83, 73], [75, 76], [68, 72]] },
      { river: [[69, 72], [65, 83]], width: 3 },
    ],
    islands: [box(76, 69, 2.5, 2)],
  },
  {
    id: 'boston',
    name: 'Metro Boston',
    neighbors: { north: 'Lynn', south: 'Quincy', east: 'Hull', west: 'Newton' },
    water: [
      { name: 'Boston Harbor', label: [70, 58], area: [[80, -1], [101, -1], [101, 101], [70, 101], [78, 89], [68, 82], [62, 72], [53, 64], [56, 56], [53, 49], [55, 45], [59, 47], [68, 51], [74, 44], [82, 42], [84, 34], [76, 26], [79, 12]] },
      { river: [[45, 40], [52, 43], [55, 49]], width: 4 }, // Inner harbor
      { name: 'Charles River', label: [34, 47], river: [[10, 101], [13, 86], [4, 70], [8, 46], [18, 43], [27, 47]], width: 2.2 },
      { river: [[27, 47], [36, 49], [45, 40]], width: 5 }, // Charles River Basin
      { name: 'Mystic River', label: [33, 27], river: [[45, 40], [39, 30], [27, 24], [23, 14]], width: 2.5 },
      { name: 'Mystic Lakes', label: [22, 10], area: box(22, 10, 3, 6) },
      { river: [[52, 42], [65, 32]], width: 2 }, // Chelsea Creek
      { name: 'Neponset River', label: [38, 81], river: [[58, 69], [45, 76], [32, 87], [20, 101]], width: 2.2 },
      { area: box(17, 34, 3, 3) }, // Fresh Pond
      { area: box(28, 63, 2.5, 2.5) }, // Jamaica Pond
    ],
    islands: [
      [[72, 68], [76, 62], [81, 61], [79, 66], [74, 70]], // Long Island
      box(80, 50, 3, 3), // Deer Island
      box(68, 66, 2.5, 3.5), // Thompson Island
      [[86, 87], [101, 80], [101, 90], [90, 92]], // Hull
    ],
  },
  {
    id: 'london',
    name: 'Metro London',
    neighbors: { north: 'Cheshunt', south: 'Croydon', east: 'Dartford', west: 'Slough' },
    water: [
      { name: 'River Thames', label: [45, 54], river: [[4, 101], [10, 78], [9, 62], [20, 55], [24, 53], [28, 60], [35, 59]], width: 3 },
      { river: [[35, 59], [45, 55], [46, 50], [49, 47], [55, 49], [62, 50], [64, 47], [65, 54], [69, 56], [71, 49]], width: 4 },
      { river: [[71, 49], [78, 51], [85, 50], [92, 54], [101, 55]], width: 6 },
      { name: 'River Lea', label: [63, 27], river: [[64, -1], [62, 18], [66, 34], [71, 48]], width: 2 },
      { name: 'Lee Reservoirs', label: [59, 12], area: box(59, 13, 2.5, 7) },
      { name: 'Royal Docks', label: [80, 45], river: [[74, 45], [85, 45]], width: 2.5 },
      { river: [[34, 48], [39, 47]], width: 2 }, // Serpentine
    ],
    islands: [],
  },
  {
    id: 'sf',
    name: 'San Francisco Bay',
    neighbors: { north: 'San Rafael', south: 'Palo Alto', east: 'Walnut Creek', west: 'Bolinas' },
    water: [
      { name: 'Pacific Ocean', label: [7, 62], area: [[-1, 29], [17, 25], [18, 35], [10, 40], [12, 70], [13, 101], [-1, 101]] },
      { name: 'San Francisco Bay', label: [53, 58], area: [[17, 25], [24, 21], [18, 10], [22, -1], [46, -1], [40, 6], [52, 16], [60, 20], [64, 30], [54, 37], [56, 45], [70, 52], [86, 62], [94, 78], [101, 88], [101, 101], [70, 101], [50, 90], [43, 82], [44, 70], [41, 63], [44, 57], [40, 50], [40, 39], [28, 36], [17, 35]] },
    ],
    islands: [
      box(30, 23, 3.5, 3), // Angel Island
      box(45, 33, 2.5, 3), // Treasure Island
      box(31, 31, 1.5, 1.5), // Alcatraz
    ],
  },
  {
    id: 'istanbul',
    name: 'Istanbul',
    neighbors: { north: 'Kemerburgaz', south: 'Yalova', east: 'Izmit', west: 'Silivri' },
    water: [
      { name: 'Black Sea', label: [55, 3], area: [[22, -1], [101, -1], [101, 5], [80, 7], [55, 5], [30, 6]] },
      { name: 'Bosphorus', label: [69, 34], river: [[83, 3], [75, 17], [70, 30], [66, 40], [63, 52], [59, 62], [52, 73]], width: 4.5 },
      { name: 'Golden Horn', label: [42, 62], river: [[53, 71], [44, 66], [38, 55]], width: 2.5 },
      { name: 'Sea of Marmara', label: [34, 93], area: [[-1, 90], [15, 88], [30, 86], [42, 80], [48, 74], [55, 72], [60, 74], [65, 82], [75, 92], [80, 101], [-1, 101]] },
      { name: 'Alibey Reservoir', label: [33, 37], river: [[31, 30], [34, 38], [37, 46]], width: 2.5 },
    ],
    islands: [],
  },
  {
    id: 'seattle',
    name: 'Seattle',
    neighbors: { north: 'Everett', south: 'Tacoma', east: 'Bellevue', west: 'Bremerton' },
    water: [
      { name: 'Puget Sound', label: [13, 45], area: [[10, -1], [34, -1], [30, 16], [36, 30], [33, 44], [42, 54], [36, 62], [28, 70], [34, 86], [26, 101], [2, 101], [8, 66], [5, 30]] },
      { name: 'Lake Washington', label: [72, 45], area: [[68, 8], [75, 6], [78, 30], [75, 55], [82, 82], [76, 86], [68, 66], [65, 40]] },
      { name: 'Ship Canal', label: [45, 31], river: [[34, 30], [44, 34], [54, 32]], width: 2.5 },
      { name: 'Lake Union', label: [53, 40], area: box(53, 38, 3, 6) },
      { river: [[54, 33], [60, 37], [66, 36]], width: 2.5 }, // Montlake Cut
      { name: 'Duwamish River', label: [46, 80], river: [[39, 58], [44, 72], [50, 84], [58, 101]], width: 2.5 },
      { name: 'Lake Sammamish', label: [93, 50], area: box(93, 50, 3, 18) },
    ],
    islands: [[[2, 64], [14, 68], [16, 86], [6, 90]], box(73, 62, 2, 7)], // Vashon and Mercer
  },
  {
    id: 'chicago',
    name: 'Chicago',
    neighbors: { north: 'Evanston', south: 'Joliet', east: 'Gary', west: 'Naperville' },
    water: [
      { name: 'Lake Michigan', label: [82, 30], area: [[55, -1], [101, -1], [101, 80], [88, 88], [78, 84], [72, 70], [66, 52], [65, 38], [60, 20]] },
      { name: 'Chicago River', label: [52, 40], river: [[67, 45], [54, 45]], width: 2.5 },
      { river: [[54, 45], [48, 30], [44, 16], [40, -2]], width: 2.2 }, // North Branch
      { river: [[54, 45], [52, 56], [44, 66], [30, 72], [16, 82], [-2, 88]], width: 2.5 }, // South Branch and canal
      { name: 'Calumet River', label: [66, 88], river: [[77, 81], [66, 82], [56, 90], [40, 92], [28, 101]], width: 2.5 },
      { name: 'Lake Calumet', label: [70, 93], area: box(67, 91, 3, 4) },
    ],
    islands: [],
  },
  {
    id: 'neworleans',
    name: 'New Orleans',
    neighbors: { north: 'Mandeville', south: 'Houma', east: 'Slidell', west: 'Kenner' },
    water: [
      { name: 'Lake Pontchartrain', label: [42, 12], area: [[8, -1], [88, -1], [92, 10], [80, 24], [60, 28], [36, 30], [14, 26], [6, 12]] },
      { name: 'Lake Borgne', label: [91, 42], area: [[101, 26], [90, 30], [80, 42], [86, 54], [101, 56]] },
      { name: 'Mississippi River', label: [30, 66], river: [[-2, 52], [14, 62], [26, 74], [36, 68], [42, 56], [52, 54], [58, 62], [68, 66], [76, 76], [88, 82], [102, 94]], width: 4.5 },
      { name: 'Industrial Canal', label: [62, 44], river: [[58, 27], [60, 45], [62, 62]], width: 2 },
      { river: [[60, 45], [72, 45], [82, 42]], width: 2 }, // Intracoastal Waterway
      { area: box(30, 90, 7, 6) },
      { area: box(68, 92, 9, 5) },
    ],
    islands: [],
  },
  {
    id: 'hongkong',
    name: 'Hong Kong',
    neighbors: { north: 'Shenzhen', south: 'Lamma', east: 'Sai Kung', west: 'Lantau' },
    water: [
      { name: 'Victoria Harbour', label: [42, 62], area: [[18, 52], [34, 56], [52, 58], [64, 55], [72, 60], [86, 62], [101, 56], [101, 74], [82, 70], [70, 68], [60, 66], [44, 70], [30, 68], [18, 72]] },
      { name: 'South China Sea', label: [52, 93], area: [[-1, 58], [18, 52], [18, 72], [26, 82], [40, 90], [54, 84], [66, 92], [80, 86], [101, 92], [101, 101], [-1, 101]] },
      { name: 'Tolo Harbour', label: [81, 20], area: [[101, 6], [86, 14], [70, 18], [68, 24], [82, 26], [101, 30]] },
      { name: 'Deep Bay', label: [12, 10], area: [[-1, -1], [30, -1], [22, 12], [10, 22], [-1, 26]] },
      { name: 'Shing Mun River', label: [62, 34], river: [[69, 22], [58, 32], [54, 42]], width: 2 },
    ],
    islands: [box(8, 66, 4, 5), box(56, 96, 5, 4)],
  },
  {
    id: 'sydney',
    name: 'Sydney',
    neighbors: { north: 'Hornsby', south: 'Wollongong', east: 'Manly', west: 'Penrith' },
    water: [
      { name: 'Tasman Sea', label: [92, 74], area: [[101, 16], [88, 30], [92, 40], [84, 56], [86, 70], [76, 84], [78, 101], [101, 101]] },
      { name: 'Port Jackson', label: [72, 42], river: [[91, 36], [78, 40], [68, 46], [58, 43], [49, 47]], width: 6 },
      { name: 'Parramatta River', label: [30, 45], river: [[49, 47], [40, 42], [28, 49], [14, 46], [-2, 50]], width: 2.5 },
      { name: 'Middle Harbour', label: [72, 25], river: [[80, 39], [72, 30], [76, 20], [66, 12]], width: 3 },
      { name: 'Lane Cove River', label: [42, 25], river: [[49, 45], [46, 32], [36, 20], [34, 8]], width: 2 },
      { name: 'Botany Bay', label: [67, 83], area: [[62, 74], [72, 76], [82, 88], [70, 92], [58, 86]] },
      { name: 'Georges River', label: [34, 90], river: [[60, 84], [44, 86], [30, 82], [16, 90], [-2, 86]], width: 2.5 },
    ],
    islands: [box(63, 44, 1.5, 1.5)],
  },
  {
    id: 'detroit',
    name: 'Detroit and Windsor',
    neighbors: { north: 'Flint', south: 'Toledo', east: 'Windsor', west: 'Ann Arbor' },
    water: [
      { name: 'Lake St. Clair', label: [85, 20], area: [[72, -1], [101, -1], [101, 36], [84, 40], [70, 32], [66, 16]] },
      { name: 'Detroit River', label: [50, 55], river: [[74, 34], [60, 46], [46, 54], [36, 68], [34, 84], [38, 102]], width: 5 },
      { name: 'Lake Erie', label: [62, 94], area: [[36, 90], [52, 86], [74, 90], [101, 84], [101, 101], [36, 101]] },
      { name: 'Rouge River', label: [20, 57], river: [[40, 61], [30, 56], [18, 62], [8, 54], [-2, 56]], width: 2.2 },
    ],
    islands: [box(65, 41, 3, 2), box(37, 76, 2, 6)], // Belle Isle and Grosse Ile
  },
];

export const getCityMap = (id?: string): CityMap | undefined => CITY_MAPS.find((map) => map.id === id);

function inArea(x: number, y: number, area: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = area.length - 1; i < area.length; j = i++) {
    const [xi, yi] = area[i];
    const [xj, yj] = area[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function nearLine(x: number, y: number, line: Point[], radius: number): boolean {
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1];
    const [bx, by] = line[i];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(x - ax - t * dx, y - ay - t * dy) <= radius) return true;
  }
  return false;
}

/** Index of the water feature covering this tile, or -1 for land. */
export function waterFeatureAt(map: CityMap, tileX: number, tileY: number, size: number): number {
  const x = ((tileX + 0.5) / size) * 100;
  const y = ((tileY + 0.5) / size) * 100;
  if (map.islands.some((island) => inArea(x, y, island))) return -1;
  // Named features win where water overlaps, so their tiles stay with their label.
  let unnamed = -1;
  for (let i = 0; i < map.water.length; i++) {
    const feature = map.water[i];
    const hit = feature.area
      ? inArea(x, y, feature.area)
      : // Never thinner than 2 tiles, so small maps keep their rivers.
        nearLine(x, y, feature.river!, Math.max(feature.width! / 2, 100 / size));
    if (!hit) continue;
    if (feature.name) return i;
    unnamed = i;
  }
  return unnamed;
}
