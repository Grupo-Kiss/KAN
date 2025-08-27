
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
  // La primera pieza se puede colocar en cualquier lugar. Las siguientes deben tocar a otra.
  const isBoardEmpty = Object.values(board).every(tile => tile.piece === null);
  return isBoardEmpty || hasNeighbor;
}
