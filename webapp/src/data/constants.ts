
import { HexColor } from '../types/game';

/**
 * Una plantilla para crear una pieza, sin estado específico del jugador o del juego (como id, jugador o rotación).
 * El orden de los colores comienza en el lado superior (índice 0) y continúa en el sentido de las agujas del reloj.
 */
export interface PieceTemplate {
  name: string;
  colors: [HexColor, HexColor, HexColor, HexColor, HexColor, HexColor];
}

// Catálogo de todas las plantillas de fichas disponibles en el juego.
export const PIECE_TEMPLATES: PieceTemplate[] = [
  { name: 'Temuyin', colors: ['green', 'yellow', 'red', 'grey', 'grey', 'grey'] },
  { name: 'Ogodei', colors: ['purple', 'green', 'orange', 'grey', 'grey', 'grey'] },
  { name: 'Kublai', colors: ['orange', 'grey', 'grey', 'blue', 'grey', 'grey'] },
  { name: 'Jamuka', colors: ['yellow', 'orange', 'grey', 'purple', 'grey', 'grey'] },
  { name: 'Yesugei', colors: ['purple', 'grey', 'grey', 'yellow', 'grey', 'grey'] },
  { name: 'Borte', colors: ['green', 'orange', 'purple', 'grey', 'grey', 'grey'] },
  { name: 'Mongke', colors: ['blue', 'purple', 'orange', 'grey', 'grey', 'grey'] },
  { name: 'Baty', colors: ['yellow', 'grey', 'grey', 'purple', 'grey', 'grey'] },
  { name: 'Toghan', colors: ['green', 'orange', 'red', 'grey', 'grey', 'grey'] },
  { name: 'Guyuk', colors: ['purple', 'grey', 'grey', 'grey', 'grey', 'grey'] },
  // La pieza Qudak es especial y contiene los 6 colores principales.
  { name: 'Qudak', colors: ['red', 'green', 'blue', 'yellow', 'purple', 'orange'] },
];
