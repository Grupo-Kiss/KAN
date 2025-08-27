
import { Board, Piece, Player, Tile } from "../types/game";
import { PIECE_TEMPLATES } from "../data/constants";

// Define la estructura del estado completo del juego
export interface GameState {
  board: Board;
  players: {
    [key in Player]: {
      hand: Piece[]; // Fichas que el jugador aún no ha colocado
    };
  };
  currentPlayer: Player;
  turn: number;
}

// Crea el tablero inicial con 37 casillas vacías
function createInitialBoard(): Board {
  const board: Board = {};
  const rows = [4, 5, 6, 7, 6, 5, 4];
  let idCounter = 0;

  rows.forEach((cols) => {
    Array.from({ length: cols }).forEach(() => {
      idCounter++;
      const tileId = String(idCounter);
      board[tileId] = { id: tileId, piece: null };
    });
  });

  return board;
}

// Crea el estado inicial completo para una nueva partida
export function createInitialGameState(): GameState {
  let pieceIdCounter = 0;

  const whiteHand: Piece[] = PIECE_TEMPLATES.map(template => ({
    id: pieceIdCounter++,
    player: 'white',
    colors: template.colors,
    rotation: 0,
  }));

  const blackHand: Piece[] = PIECE_TEMPLATES.map(template => ({
    id: pieceIdCounter++,
    player: 'black',
    colors: template.colors,
    rotation: 0,
  }));

  return {
    board: createInitialBoard(),
    players: {
      white: { hand: whiteHand },
      black: { hand: blackHand },
    },
    currentPlayer: 'white', // Las blancas empiezan
    turn: 1,
  };
}
