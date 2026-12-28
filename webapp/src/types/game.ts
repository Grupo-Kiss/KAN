export type HexColor = 'red' | 'green' | 'blue' | 'yellow' | 'purple' | 'grey';

export type Player = 'white' | 'black';

export type Rotation = 0 | 1 | 2 | 3 | 4 | 5;

export type WinReason = 'pieces' | 'qudak' | 'flower';

export interface Piece {
  id: number;
  name: string;
  player: Player;
  colors: [HexColor, HexColor, HexColor, HexColor, HexColor, HexColor];
  rotation: Rotation;
}

export interface Tile {
  id: string;
  piece: Piece | null;
}

export type Board = Record<string, Tile>;
