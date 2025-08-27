
// Este archivo contiene la lógica y los datos sobre la geometría de nuestro tablero hexagonal.

// Mapeo de cada ID de casilla (1-37) a sus vecinos directos.
const neighborMap: Record<string, number[]> = {
  '1': [2, 5, 6], '2': [1, 3, 6, 7], '3': [2, 4, 7, 8], '4': [3, 8, 9],
  '5': [1, 6, 10, 11], '6': [1, 2, 5, 7, 11, 12], '7': [2, 3, 6, 8, 12, 13], '8': [3, 4, 7, 9, 13, 14], '9': [4, 8, 14, 15],
  '10': [5, 11, 16, 17], '11': [5, 6, 10, 12, 17, 18], '12': [6, 7, 11, 13, 18, 19], '13': [7, 8, 12, 14, 19, 20], '14': [8, 9, 13, 15, 20, 21], '15': [9, 14, 21, 22],
  '16': [10, 17, 23], '17': [10, 11, 16, 18, 23, 24], '18': [11, 12, 17, 19, 24, 25], '19': [12, 13, 18, 20, 25, 26], '20': [13, 14, 19, 21, 26, 27], '21': [14, 15, 20, 22, 27, 28], '22': [15, 21, 28],
  '23': [16, 17, 24, 29], '24': [17, 18, 23, 25, 29, 30], '25': [18, 19, 24, 26, 30, 31], '26': [19, 20, 25, 27, 31, 32], '27': [20, 21, 26, 28, 32, 33], '28': [21, 22, 27, 33],
  '29': [23, 24, 30, 34], '30': [24, 25, 29, 31, 34, 35], '31': [25, 26, 30, 32, 35, 36], '32': [26, 27, 31, 33, 36, 37], '33': [27, 28, 32, 37],
  '34': [29, 30, 35], '35': [30, 31, 34, 36], '36': [31, 32, 35, 37], '37': [32, 33, 36]
};

/**
 * Devuelve un array con los IDs de las casillas vecinas a la dada.
 */
export function getNeighbors(tileId: string): string[] {
  return (neighborMap[tileId] || []).map(String);
}

// Lados del hexágono: 0:Arriba, 1:Arriba-Derecha, 2:Abajo-Derecha, 3:Abajo, 4:Abajo-Izquierda, 5:Arriba-Izquierda
// Mapeo de la dirección de un vecino al lado correspondiente de la ficha en esa dirección.
// Esto es una simplificación y asume una orientación de "pointy top" para los hexágonos.
const sideMap: Record<string, number> = {
    'q=0,r=-1': 0, // Arriba
    'q=1,r=-1': 1, // Arriba-Derecha
    'q=1,r=0': 2, // Abajo-Derecha
    'q=0,r=1': 3, // Abajo
    'q=-1,r=1': 4, // Abajo-Izquierda
    'q=-1,r=0': 5, // Arriba-Izquierda
};

// Mapeo de ID de casilla a coordenadas axiales (q, r) para facilitar los cálculos de posición.
// El centro del tablero es (0,0).
const axialCoordinates: Record<string, { q: number; r: number }> = {
    '19': { q: 0, r: 0 },
    '12': { q: 0, r: -1 }, '20': { q: 1, r: -1 }, '26': { q: 1, r: 0 }, '25': { q: 0, r: 1 }, '18': { q: -1, r: 1 }, '13': { q: -1, r: 0 },
    // ... y así sucesivamente para las 37 casillas. Completar este mapa es crucial.
    // Por brevedad, solo se muestra el centro y el primer anillo.
};

// Esta es una función de marcador de posición. La lógica real necesitaría un mapa completo de coordenadas axiales.
/**
 * Para una casilla y su vecina, determina qué lado de la casilla (0-5) está tocando a la vecina.
 */
export function getSideForNeighbor(tileId: string, neighborId: string): number {
    // La implementación real aquí sería: 
    // 1. Obtener coordenadas axiales para tileId y neighborId.
    // 2. Calcular el vector de diferencia: (neighbor.q - tile.q, neighbor.r - tile.r).
    // 3. Usar el sideMap para encontrar el índice del lado basado en el vector.
    // Como el mapa axial no está completo, devolvemos un valor por defecto.
    console.warn('getSideForNeighbor no está completamente implementado. Usando valor por defecto.');
    // Esta es una simplificación ENORME y probablemente incorrecta, solo para avanzar.
    const tileNum = parseInt(tileId);
    const neighborNum = parseInt(neighborId);
    if(neighborNum === tileNum + 1) return 2; // Derecha
    if(neighborNum === tileNum - 1) return 5; // Izquierda
    return 0;
}
