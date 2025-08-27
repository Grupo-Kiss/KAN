
import { Board, Piece, Player, Tile } from "../types/game";
import { PIECE_TEMPLATES } from "../data/constants";
import { generateBoardCoordinates, getNeighbors, getOppositeSide, getSideForNeighbor } from "./grid-utils";

export interface GameState {
  board: Board;
  players: { [key in Player]: { hand: Piece[] } };
  currentPlayer: Player;
  turn: number;
  selectedTileId: string | null;
  winner: Player | null; // Nuevo: para registrar al ganador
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
    winner: null, // Nadie ha ganado al empezar
  };
}

export function isPlacementValid(
  piece: Piece, 
  tileId: string, 
  board: Board, 
  isFinalPiece: boolean // Nuevo: para la regla especial de la última ficha
): boolean {
  const neighbors = getNeighbors(tileId);
  let hasFriendlyNeighbor = false;

  for (const neighborId of neighbors) {
    const neighborTile = board[neighborId];
    if (neighborTile && neighborTile.piece) {
      // Si es la última ficha, no puede tocar una pieza enemiga.
      if (isFinalPiece && neighborTile.piece.player !== piece.player) {
        console.log('Invalid final placement: Cannot touch an opponent piece.');
        return false;
      }

      hasFriendlyNeighbor = true;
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
  return isBoardEmpty || hasFriendlyNeighbor;
}

export function checkForCaptures(board: Board, movedToTileId: string, currentPlayer: Player): Board {
  const neighborsOfMovedPiece = getNeighbors(movedToTileId);
  let newBoard = { ...board };

  for (const neighborId of neighborsOfMovedPiece) {
    const neighborTile = newBoard[neighborId];
    if (neighborTile && neighborTile.piece && neighborTile.piece.player !== currentPlayer) {
      const potentialCaptureNeighbors = getNeighbors(neighborId);
      let isCaptured = false;

      for (let i = 0; i < 3; i++) {
        const side1 = i;
        const side2 = getOppositeSide(side1);
        const neighbor1 = newBoard[potentialCaptureNeighbors[side1]];
        const neighbor2 = newBoard[potentialCaptureNeighbors[side2]];

        if (neighbor1 && neighbor1.piece && neighbor1.piece.player === currentPlayer &&
            neighbor2 && neighbor2.piece && neighbor2.piece.player === currentPlayer) {
          isCaptured = true;
          break;
        }
      }

      if (isCaptured) {
        console.log(`Piece at ${neighborId} captured!`);
        newBoard[neighborId] = { ...neighborTile, piece: null };
      }
    }
  }

  return newBoard;
}

/**
 * Comprueba todas las condiciones de victoria.
 * @returns El jugador ganador o null si no hay ganador.
 */

import { Board, Piece, Player, Tile } from "../types/game";
import { PIECE_TEMPLATES } from "../data/constants";
import { generateBoardCoordinates, getNeighbors, getOppositeSide, getSideForNeighbor } from "./grid-utils";

export interface GameState {
  board: Board;
  players: { [key in Player]: { hand: Piece[] } };
  currentPlayer: Player;
  turn: number;
  selectedTileId: string | null;
  winner: Player | null;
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
    players: { white: { hand: whiteHand }, black: { hand: blackHand } },
    currentPlayer: 'white',
    turn: 1,
    selectedTileId: null,
    winner: null,
  };
}

export function isPlacementValid(
  piece: Piece, 
  tileId: string, 
  board: Board, 
  isFinalPiece: boolean 
): boolean {
  const neighbors = getNeighbors(tileId);
  let hasFriendlyNeighbor = false;

  for (const neighborId of neighbors) {
    const neighborTile = board[neighborId];
    if (neighborTile && neighborTile.piece) {
      if (isFinalPiece && neighborTile.piece.player !== piece.player) {
        console.log('Invalid final placement: Cannot touch an opponent piece.');
        return false;
      }

      hasFriendlyNeighbor = true;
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
  return isBoardEmpty || hasFriendlyNeighbor;
}

export function checkForCaptures(board: Board, movedToTileId: string, currentPlayer: Player): Board {
  const neighborsOfMovedPiece = getNeighbors(movedToTileId);
  let newBoard = { ...board };

  for (const neighborId of neighborsOfMovedPiece) {
    const neighborTile = newBoard[neighborId];
    if (neighborTile && neighborTile.piece && neighborTile.piece.player !== currentPlayer) {
      const potentialCaptureNeighbors = getNeighbors(neighborId);
      let isCaptured = false;

      for (let i = 0; i < 3; i++) {
        const side1 = i;
        const side2 = getOppositeSide(side1);
        const neighbor1 = newBoard[potentialCaptureNeighbors[side1]];
        const neighbor2 = newBoard[potentialCaptureNeighbors[side2]];

        if (neighbor1 && neighbor1.piece && neighbor1.piece.player === currentPlayer &&
            neighbor2 && neighbor2.piece && neighbor2.piece.player === currentPlayer) {
          isCaptured = true;
          break;
        }
      }

      if (isCaptured) {
        console.log(`Piece at ${neighborId} captured!`);
        newBoard[neighborId] = { ...neighborTile, piece: null };
      }
    }
  }

  return newBoard;
}

/**
 * Comprueba todas las condiciones de victoria.
 * @returns El jugador ganador o null si no hay ganador.
 */

import { Board, Piece, Player, Tile } from "../types/game";
import { PIECE_TEMPLATES } from "../data/constants";
import { generateBoardCoordinates, getNeighbors, getOppositeSide, getSideForNeighbor } from "./grid-utils";

export interface GameState {
  board: Board;
  players: { [key in Player]: { hand: Piece[] } };
  currentPlayer: Player;
  turn: number;
  selectedTileId: string | null;
  winner: Player | null;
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
    players: { white: { hand: whiteHand }, black: { hand: blackHand } },
    currentPlayer: 'white',
    turn: 1,
    selectedTileId: null,
    winner: null,
  };
}

export function isPlacementValid(
  piece: Piece, 
  tileId: string, 
  board: Board, 
  isFinalPiece: boolean 
): boolean {
  const neighbors = getNeighbors(tileId);
  let hasFriendlyNeighbor = false;

  for (const neighborId of neighbors) {
    const neighborTile = board[neighborId];
    if (neighborTile && neighborTile.piece) {
      if (isFinalPiece && neighborTile.piece.player !== piece.player) {
        console.log('Invalid final placement: Cannot touch an opponent piece.');
        return false;
      }

      hasFriendlyNeighbor = true;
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
  return isBoardEmpty || hasFriendlyNeighbor;
}

export function checkForCaptures(board: Board, movedToTileId: string, currentPlayer: Player): Board {
  const neighborsOfMovedPiece = getNeighbors(movedToTileId);
  let newBoard = { ...board };

  for (const neighborId of neighborsOfMovedPiece) {
    const neighborTile = newBoard[neighborId];
    if (neighborTile && neighborTile.piece && neighborTile.piece.player !== currentPlayer) {
      const potentialCaptureNeighbors = getNeighbors(neighborId);
      let isCaptured = false;

      for (let i = 0; i < 3; i++) {
        const side1 = i;
        const side2 = getOppositeSide(side1);
        const neighbor1 = newBoard[potentialCaptureNeighbors[side1]];
        const neighbor2 = newBoard[potentialCaptureNeighbors[side2]];

        if (neighbor1 && neighbor1.piece && neighbor1.piece.player === currentPlayer &&
            neighbor2 && neighbor2.piece && neighbor2.piece.player === currentPlayer) {
          isCaptured = true;
          break;
        }
      }

      if (isCaptured) {
        console.log(`Piece at ${neighborId} captured!`);
        newBoard[neighborId] = { ...neighborTile, piece: null };
      }
    }
  }

  return newBoard;
}

/**
 * Comprueba todas las condiciones de victoria.
 * @returns El jugador ganador o null si no hay ganador.
 */
export function checkForWinner(board: Board, players: GameState['players'], currentPlayer: Player): Player | null {
  // Condición 1: El jugador actual ha colocado sus 11 fichas.
  const piecesOnBoard = Object.values(board).filter(tile => tile.piece && tile.piece.player === currentPlayer).length;
  if (piecesOnBoard === 11) {
    return currentPlayer;
  }

  // Condición 2: Capturar la ficha Qudak del oponente.
  const opponent = currentPlayer === 'white' ? 'black' : 'white';
  const opponentQudakTemplate = PIECE_TEMPLATES.find(template => template.name === 'Qudak');
  
  if (opponentQudakTemplate) {
    let opponentQudakOnBoard = false;
    for (const tileId in board) {
      const tile = board[tileId];
      // Comparamos por colores porque el ID de la pieza es único para cada instancia, no para el tipo.
      // Asumimos que la Qudak es la única pieza con esa combinación de colores.
      if (tile.piece && tile.piece.player === opponent && 
          tile.piece.colors.every((color, i) => color === opponentQudakTemplate.colors[i])) {
        opponentQudakOnBoard = true;
        break;
      }
    }
    if (!opponentQudakOnBoard) {
      return currentPlayer; // El oponente no tiene su Qudak en el tablero, ¡ha sido capturada!
    }
  }

  // Condición 3: Formar la "Flor del Gran Kan".
  for (const tileId in board) {
    const centerTile = board[tileId];
    if (centerTile.piece && centerTile.piece.player === currentPlayer) {
      const centerPiece = centerTile.piece;
      const neighbors = getNeighbors(tileId);

      let allNeighborsOccupiedByPlayer = true;
      if (neighbors.length === 6) { // Debe tener 6 vecinos para formar la flor
        for (const neighborId of neighbors) {
          const neighborTile = board[neighborId];
          if (!neighborTile || !neighborTile.piece || neighborTile.piece.player !== currentPlayer) {
            allNeighborsOccupiedByPlayer = false;
            break;
          }
        }
      } else {
        allNeighborsOccupiedByPlayer = false; // No tiene 6 vecinos, no puede ser el centro de la flor
      }

      if (allNeighborsOccupiedByPlayer) {
        return currentPlayer;
      }
    }
  }

  return null;
}


