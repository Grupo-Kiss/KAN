
import { Board, Piece, Player, Tile } from "../types/game";
import { PIECE_TEMPLATES } from "../data/constants";
import { generateBoardCoordinates, getNeighbors, getOppositeSide, getSideForNeighbor } from "./grid-utils";

export interface GameState {
  board: Board;
  players: { [key in Player]: { hand: Piece[] } };
  currentPlayer: Player;
  turn: number;
  selectedTileId: string | null;
}

function createInitialBoard(): Board {
  const board: Board = {};
  const boardCoords = generateBoardCoordinates();
  for (const tileId of boardCoords) {
    board[tileId] = { id: tileId, piece: null };
  }
  return board;
}

export function createInitialGameState(): GameState {
  let pieceIdCounter = 0;
  const whiteHand: Piece[] = PIECE_TEMPLATES.map(template => ({ id: pieceIdCounter++, player: 'white', colors: template.colors, rotation: 0 }));
  const blackHand: Piece[] = PIECE_TEMPLATES.map(template => ({ id: pieceIdCounter++, player: 'black', colors: template.colors, rotation: 0 }));

  return {
    board: createInitialBoard(),
    players: { white: { hand: whiteHand }, black: { hand: blackHand } },
    currentPlayer: 'white',
    turn: 1,
    selectedTileId: null,
  };
}

export function isPlacementValid(piece: Piece, tileId: string, board: Board): boolean {
  const neighbors = getNeighbors(tileId);
  let hasNeighbor = false;

  for (const neighborId of neighbors) {
    const neighborTile = board[neighborId];
    if (neighborTile && neighborTile.piece) {
      hasNeighbor = true;
      const neighborPiece = neighborTile.piece;
      
      const sideOnNewPiece = getSideForNeighbor(tileId, neighborId);
      const sideOnNeighborPiece = getOppositeSide(sideOnNewPiece);

      const colorOnNewPiece = piece.colors[(sideOnNewPiece + piece.rotation + 6) % 6];
      const colorOnNeighborPiece = neighborPiece.colors[(sideOnNeighborPiece + neighborPiece.rotation + 6) % 6];

      if (colorOnNewPiece !== 'grey' && colorOnNeighborPiece !== 'grey' && colorOnNewPiece !== colorOnNeighborPiece) {
        console.log(`Invalid placement: ${colorOnNewPiece} doesn't match ${colorOnNeighborPiece}`);
        return false;
      }
    }
  }
  const isBoardEmpty = Object.values(board).every(tile => tile.piece === null);
  return isBoardEmpty || hasNeighbor;
}

/**
 * Comprueba si algún movimiento ha resultado en una captura y devuelve el nuevo estado del tablero.
 * @param board El tablero actual.
 * @param movedToTileId El ID de la casilla donde se acaba de mover una ficha.
 * @param currentPlayer El jugador que acaba de mover.
 * @returns Un nuevo objeto de tablero con las piezas capturadas eliminadas.
 */
export function checkForCaptures(board: Board, movedToTileId: string, currentPlayer: Player): Board {
  const neighborsOfMovedPiece = getNeighbors(movedToTileId);
  let newBoard = { ...board };

  for (const neighborId of neighborsOfMovedPiece) {
    const neighborTile = newBoard[neighborId];
    // Si el vecino es una pieza del oponente, es un candidato a ser capturado.
    if (neighborTile && neighborTile.piece && neighborTile.piece.player !== currentPlayer) {
      const potentialCaptureNeighbors = getNeighbors(neighborId);
      let isCaptured = false;

      // Comprobar los 3 pares de lados opuestos
      for (let i = 0; i < 3; i++) {
        const side1 = i;
        const side2 = getOppositeSide(side1);

        const neighbor1Id = potentialCaptureNeighbors[side1];
        const neighbor2Id = potentialCaptureNeighbors[side2];

        const neighbor1 = newBoard[neighbor1Id];
        const neighbor2 = newBoard[neighbor2Id];

        // Si ambos lados opuestos están ocupados por el jugador actual, es una captura.
        if (neighbor1 && neighbor1.piece && neighbor1.piece.player === currentPlayer &&
            neighbor2 && neighbor2.piece && neighbor2.piece.player === currentPlayer) {
          isCaptured = true;
          break; // Salir del bucle, ya hemos confirmado la captura
        }
      }

      if (isCaptured) {
        console.log(`Piece at ${neighborId} captured!`);
        newBoard[neighborId] = { ...neighborTile, piece: null }; // Eliminar la pieza
      }
    }
  }

  return newBoard;
}
