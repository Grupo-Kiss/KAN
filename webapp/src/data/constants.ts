import type { HexColor } from '../types/game.ts';

export interface PieceTemplate {
  name: string;
  colors: [HexColor, HexColor, HexColor, HexColor, HexColor, HexColor];
}

/**
 * Colores en sentido horario, empezando por el sector superior-derecho
 * de la ficha punta-arriba, segun KAN-Reglas.pdf.
 */
export const PIECE_TEMPLATES: PieceTemplate[] = [
  { name: 'Qudak', colors: ['green', 'purple', 'red', 'yellow', 'blue', 'grey'] },
  { name: 'Guyuk', colors: ['purple', 'purple', 'grey', 'green', 'red', 'red'] },
  { name: 'Temuyin', colors: ['yellow', 'yellow', 'red', 'green', 'grey', 'red'] },
  { name: 'Ogodei', colors: ['yellow', 'green', 'purple', 'grey', 'red', 'red'] },
  { name: 'Kublai', colors: ['blue', 'purple', 'grey', 'green', 'red', 'blue'] },
  { name: 'Jamuka', colors: ['yellow', 'red', 'red', 'grey', 'purple', 'blue'] },
  { name: 'Yesugei', colors: ['grey', 'purple', 'yellow', 'green', 'yellow', 'blue'] },
  { name: 'Borte', colors: ['yellow', 'purple', 'red', 'green', 'red', 'blue'] },
  { name: 'Mongke', colors: ['green', 'purple', 'red', 'blue', 'red', 'green'] },
  { name: 'Batu', colors: ['yellow', 'red', 'purple', 'blue', 'red', 'green'] },
  { name: 'Toghan', colors: ['yellow', 'purple', 'red', 'green', 'red', 'blue'] },
];

export const COLOR_FILL: Record<HexColor, string> = {
  red: '#d32f2f',
  green: '#2e7d32',
  blue: '#1a237e',
  yellow: '#f9a825',
  purple: '#7b1fa2',
  grey: '#9e9e9e',
};

export const PLAYER_LABEL: Record<'white' | 'black', string> = {
  white: 'Blancas',
  black: 'Negras',
};
