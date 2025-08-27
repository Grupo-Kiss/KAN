// Lados del hexágono: 0:Arriba, 1:Arriba-Derecha, 2:Abajo-Derecha, 3:Abajo, 4:Abajo-Izquierda, 5:Arriba-Izquierda
// Estos son los vectores de dirección para cada uno de los 6 lados en coordenadas axiales.
const axialDirections = [
  { q: 0, r: -1 }, { q: 1, r: -1 }, { q: 1, r: 0 },
  { q: 0, r: 1 }, { q: -1, r: 1 }, { q: -1, r: 0 },
];

// Genera las coordenadas para nuestro tablero de 37 casillas (un hexágono de radio 3)
let boardCoordinates: string[] | null = null;
export function generateBoardCoordinates(): string[] {
  if (boardCoordinates) return boardCoordinates;

  const coords: string[] = [];
  const radius = 3;
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      // La condición del bucle ya garantiza que la suma de las coordenadas (q, r, s) es 0,
      // lo que define un hexágono perfecto. Sin embargo, nuestro tablero tiene 37 casillas, no 3*r^2+3*r+1 = 19.
      // El tablero del PDF es un hexágono de radio 3 (37 casillas), no de radio 2.
      // La fórmula del PDF es 4+5+6+7+6+5+4 = 37. El radio es 3.
      coords.push(`${q},${r}`);
    }
  }
  // La condición del bucle for para un hexágono de radio 3 es correcta y genera 37 casillas.
  boardCoordinates = coords;
  return coords;
}

/**
 * Devuelve un array con los IDs de las casillas vecinas a la dada.
 */
export function getNeighbors(tileId: string): string[] {
  const [q, r] = tileId.split(',').map(Number);
  return axialDirections.map(dir => `${q + dir.q},${r + dir.r}`);
}

/**
 * Para una casilla y su vecina, determina qué lado de la casilla (0-5) está tocando a la vecina.
 */
export function getSideForNeighbor(tileId: string, neighborId: string): number {
  const [q1, r1] = tileId.split(',').map(Number);
  const [q2, r2] = neighborId.split(',').map(Number);
  const dq = q2 - q1;
  const dr = r2 - r1;

  const sideIndex = axialDirections.findIndex(dir => dir.q === dq && dir.r === dr);
  return sideIndex !== -1 ? sideIndex : -1; // Devuelve -1 si no son vecinos
}

/**
 * Devuelve el índice del lado opuesto (0 -> 3, 1 -> 4, etc.)
 */
export function getOppositeSide(side: number): number {
  return (side + 3) % 6;
}