/** Lados punta-arriba, horarios desde el vecino superior-derecho. */
export const AXIAL_DIRECTIONS = [
  { q: 1, r: -1 },
  { q: 1, r: 0 },
  { q: 0, r: 1 },
  { q: -1, r: 1 },
  { q: -1, r: 0 },
  { q: 0, r: -1 },
] as const;

export const BOARD_RADIUS = 3;

let boardCoordinates: string[] | null = null;

export function tileId(q: number, r: number): string {
  return `${q},${r}`;
}

export function parseTileId(id: string): { q: number; r: number } {
  const [q, r] = id.split(',').map(Number);
  return { q, r };
}

export function generateBoardCoordinates(): string[] {
  if (boardCoordinates) return boardCoordinates;

  const coords: string[] = [];
  for (let q = -BOARD_RADIUS; q <= BOARD_RADIUS; q++) {
    const r1 = Math.max(-BOARD_RADIUS, -q - BOARD_RADIUS);
    const r2 = Math.min(BOARD_RADIUS, -q + BOARD_RADIUS);
    for (let r = r1; r <= r2; r++) {
      coords.push(tileId(q, r));
    }
  }
  boardCoordinates = coords;
  return coords;
}

export function isOnBoard(id: string): boolean {
  return generateBoardCoordinates().includes(id);
}

export function getNeighbors(id: string): string[] {
  const { q, r } = parseTileId(id);
  return AXIAL_DIRECTIONS.map((dir) => tileId(q + dir.q, r + dir.r));
}

export function getOnBoardNeighbors(id: string): string[] {
  return getNeighbors(id).filter(isOnBoard);
}

export function getSideForNeighbor(tile: string, neighbor: string): number {
  const a = parseTileId(tile);
  const b = parseTileId(neighbor);
  const dq = b.q - a.q;
  const dr = b.r - a.r;
  return AXIAL_DIRECTIONS.findIndex((dir) => dir.q === dq && dir.r === dr);
}

export function getOppositeSide(side: number): number {
  return (side + 3) % 6;
}

export function axialToPixel(q: number, r: number, size: number): { x: number; y: number } {
  return {
    x: size * Math.sqrt(3) * (q + r / 2),
    y: size * 1.5 * r,
  };
}
