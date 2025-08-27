
// webapp/src/types/game.ts

// Definimos los 6 colores posibles que pueden tener los lados de una ficha.
export type HexColor = 'red' | 'green' | 'blue' | 'yellow' | 'purple' | 'orange' | 'grey';

// Representa a un jugador.
export type Player = 'white' | 'black';

// Representa una única ficha de juego.
export interface Piece {
  id: number; // Un identificador único para la ficha
  player: Player; // El jugador al que pertenece
  // Un array de 6 colores que representa los lados de la ficha, en orden.
  // El primer color es el lado superior, y siguen en sentido horario.
  colors: [HexColor, HexColor, HexColor, HexColor, HexColor, HexColor];
  // La rotación actual de la ficha, de 0 a 5 (0 = 0 grados, 1 = 60 grados, etc.)
  rotation: 0 | 1 | 2 | 3 | 4 | 5;
}

// Representa una casilla hexagonal en el tablero.
export interface Tile {
  id: string; // Un identificador para la casilla (ej: 'A', 'B', 'C1')
  // La pieza que ocupa esta casilla, o null si está vacía.
  piece: Piece | null;
}

// Representa el estado completo del tablero.
// Usamos un Record para mapear el id de la casilla a su estado.
export type Board = Record<string, Tile>;

