
import { Board, Piece, Player, Tile } from "../types/game";
import { PIECE_TEMPLATES } from "../data/constants";
import { getNeighbors, getSideForNeighbor } from "./grid-utils";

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
  selectedTileId: string | null; // ID de la casilla con la ficha seleccionada para mover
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
    selectedTileId: null, // No hay nada seleccionado al empezar
  };
}

/**
 * Valida si una colocación de ficha es válida según las reglas de adyacencia de color.
 */
export function isPlacementValid(piece: Piece, tileId: string, board: Board): boolean {
  const neighbors = getNeighbors(tileId);
  if (neighbors.length === 0) return true; // No hay vecinos, es válido

  for (const neighborId of neighbors) {
    const neighborTile = board[neighborId];
    if (neighborTile && neighborTile.piece) {
      const neighborPiece = neighborTile.piece;
      
      // Determinar qué lados se están tocando
      const sideOnNewPiece = getSideForNeighbor(tileId, neighborId);
      const sideOnNeighborPiece = getSideForNeighbor(neighborId, tileId);

      // Obtener el color real de cada lado, considerando la rotación
      const colorOnNewPiece = piece.colors[(sideOnNewPiece + piece.rotation) % 6];
      const colorOnNeighborPiece = neighborPiece.colors[(sideOnNeighborPiece + neighborPiece.rotation) % 6];

      // Si los colores son diferentes y ninguno es gris (comodín), la jugada no es válida
      if (colorOnNewPiece !== 'grey' && colorOnNeighborPiece !== 'grey' && colorOnNewPiece !== colorOnNeighborPiece) {
        console.log(`Invalid placement at tile ${tileId}: Side ${sideOnNewPiece} (color ${colorOnNewPiece}) doesn't match neighbor ${neighborId} side ${sideOnNeighborPiece} (color ${colorOnNeighborPiece})`);
        return false;
      }
    }
  }

  return true; // Si todas las comprobaciones de vecinos pasan, es válido
}
