import { PIECE_TEMPLATES } from '../data/constants.ts';
import type { Board, Piece, Player, Rotation, WinReason } from '../types/game.ts';
import {
  generateBoardCoordinates,
  getNeighbors,
  getOnBoardNeighbors,
  getOppositeSide,
  getSideForNeighbor,
  isOnBoard,
} from './grid-utils.ts';

export interface PlayerState {
  hand: Piece[];
  flop: Piece[];
  openedWithQudak: boolean;
  lastMovedPieceId: number | null;
}

export interface GameState {
  board: Board;
  players: Record<Player, PlayerState>;
  currentPlayer: Player;
  turn: number;
  selectedHandPieceId: number | null;
  selectedTileId: string | null;
  pendingRotation: Rotation;
  winner: Player | null;
  winReason: WinReason | null;
  message: string;
}

export interface ActionResult {
  ok: boolean;
  state: GameState;
  error?: string;
}

function opponentOf(player: Player): Player {
  return player === 'white' ? 'black' : 'white';
}

function createInitialBoard(): Board {
  const board: Board = {};
  for (const id of generateBoardCoordinates()) {
    board[id] = { id, piece: null };
  }
  return board;
}

function createHand(player: Player, startId: number): { hand: Piece[]; nextId: number } {
  let nextId = startId;
  const hand = PIECE_TEMPLATES.map((template) => ({
    id: nextId++,
    name: template.name,
    player,
    colors: template.colors,
    rotation: 0 as Rotation,
  }));
  return { hand, nextId };
}

export function createInitialGameState(): GameState {
  const white = createHand('white', 0);
  const black = createHand('black', white.nextId);
  return {
    board: createInitialBoard(),
    players: {
      white: { hand: white.hand, flop: [], openedWithQudak: false, lastMovedPieceId: null },
      black: { hand: black.hand, flop: [], openedWithQudak: false, lastMovedPieceId: null },
    },
    currentPlayer: 'white',
    turn: 1,
    selectedHandPieceId: white.hand[0]?.id ?? null,
    selectedTileId: null,
    pendingRotation: 0,
    winner: null,
    winReason: null,
    message: 'Blancas abren con Qudak.',
  };
}

export function colorOnSide(piece: Piece, side: number): Piece['colors'][number] {
  return piece.colors[(side - piece.rotation + 6) % 6];
}

export function piecesOnBoard(board: Board, player: Player): Piece[] {
  return Object.values(board)
    .map((tile) => tile.piece)
    .filter((piece): piece is Piece => piece !== null && piece.player === player);
}

export function findQudakOnBoard(board: Board, player: Player): Piece | null {
  return piecesOnBoard(board, player).find((piece) => piece.name === 'Qudak') ?? null;
}

export function reservePieces(state: GameState, player: Player): Piece[] {
  return [...state.players[player].hand, ...state.players[player].flop];
}

export function qudakStillInGame(state: GameState, player: Player): boolean {
  const inReserve = reservePieces(state, player).some((piece) => piece.name === 'Qudak');
  return inReserve || findQudakOnBoard(state.board, player) !== null;
}

function takeReservePiece(
  player: PlayerState,
  pieceId: number,
): { piece: Piece; hand: Piece[]; flop: Piece[] } | null {
  const fromHand = player.hand.find((piece) => piece.id === pieceId);
  if (fromHand) {
    return {
      piece: fromHand,
      hand: player.hand.filter((piece) => piece.id !== pieceId),
      flop: player.flop,
    };
  }
  const fromFlop = player.flop.find((piece) => piece.id === pieceId);
  if (!fromFlop) return null;
  return {
    piece: fromFlop,
    hand: player.hand,
    flop: player.flop.filter((piece) => piece.id !== pieceId),
  };
}

function sendCapturesToFlop(
  players: Record<Player, PlayerState>,
  captured: Piece[],
): Record<Player, PlayerState> {
  const next = {
    white: { ...players.white, hand: [...players.white.hand], flop: [...players.white.flop] },
    black: { ...players.black, hand: [...players.black.hand], flop: [...players.black.flop] },
  };
  for (const piece of captured) {
    if (piece.name === 'Qudak') continue;
    next[piece.player].flop.push({ ...piece, rotation: 0 });
  }
  return next;
}

function withRotation(piece: Piece, rotation: Rotation): Piece {
  return { ...piece, rotation };
}

export function placementError(
  piece: Piece,
  tileId: string,
  board: Board,
  options: { ignoreTileId?: string; lastPiece: boolean },
): string | null {
  if (!isOnBoard(tileId)) return 'Esa casilla no pertenece al tablero.';
  const tile = board[tileId];
  if (!tile) return 'Esa casilla no pertenece al tablero.';
  if (tile.piece && tileId !== options.ignoreTileId) return 'La casilla esta ocupada.';

  const neighbors = getNeighbors(tileId);
  let opponentTouches = 0;
  for (const neighborId of neighbors) {
    if (neighborId === options.ignoreTileId) continue;
    const neighborPiece = board[neighborId]?.piece;
    if (!neighborPiece) continue;
    if (neighborPiece.player !== piece.player) opponentTouches += 1;
  }
  if (opponentTouches >= 2) {
    return 'No se puede ubicar una ficha que toque dos fichas del adversario.';
  }

  for (const neighborId of neighbors) {
    if (neighborId === options.ignoreTileId) continue;
    const neighborPiece = board[neighborId]?.piece;
    if (!neighborPiece) continue;

    if (options.lastPiece && neighborPiece.player !== piece.player) {
      return 'La ultima pieza no puede tocar una pieza del adversario.';
    }

    const sideOnPiece = getSideForNeighbor(tileId, neighborId);
    if (sideOnPiece < 0) continue;
    const sideOnNeighbor = getOppositeSide(sideOnPiece);
    const colorA = colorOnSide(piece, sideOnPiece);
    const colorB = colorOnSide(neighborPiece, sideOnNeighbor);
    if (colorA !== colorB) {
      return `Los colores no coinciden: ${colorA} con ${colorB}.`;
    }
  }
  return null;
}

export function invadedSides(board: Board, tileId: string, attacker: Player): number {
  let count = 0;
  for (const neighborId of getOnBoardNeighbors(tileId)) {
    const neighbor = board[neighborId]?.piece;
    if (neighbor && neighbor.player === attacker) count += 1;
  }
  return count;
}

export function applyCaptures(board: Board, attacker: Player): { board: Board; captured: Piece[] } {
  const next: Board = { ...board };
  const captured: Piece[] = [];
  for (const tile of Object.values(board)) {
    if (!tile.piece || tile.piece.player === attacker) continue;
    if (invadedSides(board, tile.id, attacker) >= 2) {
      captured.push(tile.piece);
      next[tile.id] = { ...tile, piece: null };
    }
  }
  return { board: next, captured };
}

export function hasFlower(board: Board, player: Player): boolean {
  for (const tile of Object.values(board)) {
    if (!tile.piece || tile.piece.player !== player) continue;
    const neighbors = getOnBoardNeighbors(tile.id);
    if (neighbors.length !== 6) continue;
    const ring = neighbors.map((id) => board[id]?.piece ?? null);
    if (ring.some((piece) => !piece || piece.player !== player)) continue;
    const flower = [tile.piece, ...ring.filter((piece): piece is Piece => piece !== null)];
    if (flower.some((piece) => piece.name === 'Qudak')) return true;
  }
  return false;
}

export function evaluateWinner(
  state: GameState,
  actor: Player,
): { winner: Player; reason: WinReason } | null {
  if (state.players[actor].hand.length === 0 && state.players[actor].flop.length === 0) {
    return { winner: actor, reason: 'pieces' };
  }
  if (!qudakStillInGame(state, opponentOf(actor))) {
    return { winner: actor, reason: 'qudak' };
  }
  if (hasFlower(state.board, actor)) {
    return { winner: actor, reason: 'flower' };
  }
  return null;
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    board: { ...state.board },
    players: {
      white: {
        ...state.players.white,
        hand: [...state.players.white.hand],
        flop: [...state.players.white.flop],
      },
      black: {
        ...state.players.black,
        hand: [...state.players.black.hand],
        flop: [...state.players.black.flop],
      },
    },
  };
}

function finishTurn(state: GameState, actor: Player, message: string): GameState {
  const result = evaluateWinner(state, actor);
  if (result) {
    return {
      ...state,
      winner: result.winner,
      winReason: result.reason,
      selectedHandPieceId: null,
      selectedTileId: null,
      message: winMessage(result.winner, result.reason),
    };
  }
  const next = opponentOf(actor);
  const nextReserve = reservePieces(state, next);
  const mustOpen = !state.players[next].openedWithQudak;
  const qudak = nextReserve.find((piece) => piece.name === 'Qudak');
  return {
    ...state,
    currentPlayer: next,
    turn: state.turn + 1,
    selectedHandPieceId: mustOpen ? (qudak?.id ?? null) : (nextReserve[0]?.id ?? null),
    selectedTileId: null,
    pendingRotation: 0,
    message,
  };
}

function winMessage(player: Player, reason: WinReason): string {
  const name = player === 'white' ? 'Blancas' : 'Negras';
  if (reason === 'pieces') return `${name} ganan: se quedaron sin fichas.`;
  if (reason === 'qudak') return `${name} ganan: capturaron la Qudak rival.`;
  return `${name} ganan: armaron la flor del Gran Kan.`;
}

export function selectHandPiece(state: GameState, pieceId: number): GameState {
  if (state.winner) return state;
  const piece = reservePieces(state, state.currentPlayer).find((item) => item.id === pieceId);
  if (!piece) return state;
  if (!state.players[state.currentPlayer].openedWithQudak && piece.name !== 'Qudak') {
    return { ...state, message: 'Hay que abrir con Qudak.' };
  }
  return {
    ...state,
    selectedHandPieceId: pieceId,
    selectedTileId: null,
    pendingRotation: piece.rotation,
    message: `Ficha ${piece.name} lista para colocar.`,
  };
}

export function selectBoardTile(state: GameState, tileId: string): GameState {
  if (state.winner) return state;
  const tile = state.board[tileId];
  if (!tile?.piece || tile.piece.player !== state.currentPlayer) return state;
  const locked = state.players[state.currentPlayer].lastMovedPieceId === tile.piece.id;
  return {
    ...state,
    selectedTileId: tileId,
    selectedHandPieceId: null,
    pendingRotation: tile.piece.rotation,
    message: locked
      ? `Ficha ${tile.piece.name} se movio el turno anterior. Hay que mover otra pieza.`
      : `Ficha ${tile.piece.name} seleccionada. Mover, rotar o quitar.`,
  };
}

export function rotatePending(state: GameState, delta: 1 | -1): GameState {
  if (state.winner) return state;
  if (state.selectedHandPieceId === null && state.selectedTileId === null) return state;
  const next = ((state.pendingRotation + delta + 6) % 6) as Rotation;
  const selectedHand = reservePieces(state, state.currentPlayer).find(
    (piece) => piece.id === state.selectedHandPieceId,
  );
  const selectedTile = state.selectedTileId ? state.board[state.selectedTileId]?.piece : null;
  const name = selectedHand?.name ?? selectedTile?.name;
  return {
    ...state,
    pendingRotation: next,
    message: name ? `Ficha ${name} rotada.` : state.message,
  };
}

export function placeSelected(state: GameState, tileId: string): ActionResult {
  if (state.winner) return { ok: false, state, error: 'La partida ya termino.' };
  const player = state.currentPlayer;
  const taken = takeReservePiece(state.players[player], state.selectedHandPieceId ?? -1);
  if (!taken) return { ok: false, state, error: 'Elegi una ficha de la mano o del flop.' };
  const piece = taken.piece;
  if (!state.players[player].openedWithQudak && piece.name !== 'Qudak') {
    return { ok: false, state, error: 'Hay que abrir con Qudak.' };
  }

  const placed = withRotation(piece, state.pendingRotation);
  const lastPiece = reservePieces(state, player).length === 1;
  const error = placementError(placed, tileId, state.board, { lastPiece });
  if (error) return { ok: false, state, error };

  const next = cloneState(state);
  next.board[tileId] = { ...next.board[tileId], piece: placed };
  next.players[player] = {
    hand: taken.hand,
    flop: taken.flop,
    openedWithQudak: true,
    lastMovedPieceId: null,
  };
  const captured = applyCaptures(next.board, player);
  next.board = captured.board;
  next.players = sendCapturesToFlop(next.players, captured.captured);
  const captureNote = captured.captured.length
    ? ` Captura: ${captured.captured.map((item) => item.name).join(', ')}.`
    : '';
  return {
    ok: true,
    state: finishTurn(next, player, `${player === 'white' ? 'Blancas' : 'Negras'} colocan ${piece.name}.${captureNote}`),
  };
}

export function moveSelected(state: GameState, tileId: string): ActionResult {
  if (state.winner) return { ok: false, state, error: 'La partida ya termino.' };
  if (!state.selectedTileId) return { ok: false, state, error: 'Elegi una ficha del tablero.' };
  if (tileId === state.selectedTileId) return { ok: false, state, error: 'Elegi otra casilla.' };

  const player = state.currentPlayer;
  const from = state.board[state.selectedTileId];
  if (!from?.piece || from.piece.player !== player) {
    return { ok: false, state, error: 'Solo se pueden mover fichas propias.' };
  }
  if (state.players[player].lastMovedPieceId === from.piece.id) {
    return {
      ok: false,
      state,
      error: 'No se puede repetir la jugada: hay que mover otra pieza.',
    };
  }

  const moved = withRotation(from.piece, state.pendingRotation);
  const error = placementError(moved, tileId, state.board, {
    ignoreTileId: state.selectedTileId,
    lastPiece: false,
  });
  if (error) return { ok: false, state, error };

  const next = cloneState(state);
  next.board[state.selectedTileId] = { ...from, piece: null };
  next.board[tileId] = { ...next.board[tileId], piece: moved };
  next.players[player] = { ...next.players[player], lastMovedPieceId: moved.id };
  const captured = applyCaptures(next.board, player);
  next.board = captured.board;
  next.players = sendCapturesToFlop(next.players, captured.captured);
  const captureNote = captured.captured.length
    ? ` Captura: ${captured.captured.map((item) => item.name).join(', ')}.`
    : '';
  return {
    ok: true,
    state: finishTurn(next, player, `${player === 'white' ? 'Blancas' : 'Negras'} mueven ${moved.name}.${captureNote}`),
  };
}

export function removeSelected(state: GameState): ActionResult {
  if (state.winner) return { ok: false, state, error: 'La partida ya termino.' };
  if (!state.selectedTileId) return { ok: false, state, error: 'Elegi una ficha propia del tablero.' };
  const player = state.currentPlayer;
  const tile = state.board[state.selectedTileId];
  if (!tile?.piece || tile.piece.player !== player) {
    return { ok: false, state, error: 'Solo se pueden quitar fichas propias.' };
  }

  const next = cloneState(state);
  const removed = { ...tile.piece, rotation: 0 as Rotation };
  next.board[state.selectedTileId] = { ...tile, piece: null };
  next.players[player] = {
    ...next.players[player],
    hand: [...next.players[player].hand, removed],
    lastMovedPieceId: null,
  };
  return {
    ok: true,
    state: finishTurn(next, player, `${player === 'white' ? 'Blancas' : 'Negras'} quitan ${removed.name}.`),
  };
}

export function legalPlaceTiles(state: GameState): string[] {
  const piece = reservePieces(state, state.currentPlayer).find(
    (item) => item.id === state.selectedHandPieceId,
  );
  if (!piece) return [];
  const placed = withRotation(piece, state.pendingRotation);
  const lastPiece = reservePieces(state, state.currentPlayer).length === 1;
  return generateBoardCoordinates().filter(
    (id) => placementError(placed, id, state.board, { lastPiece }) === null,
  );
}

export function legalMoveTiles(state: GameState): string[] {
  if (!state.selectedTileId) return [];
  const from = state.board[state.selectedTileId];
  if (!from?.piece) return [];
  if (state.players[state.currentPlayer].lastMovedPieceId === from.piece.id) return [];
  const moved = withRotation(from.piece, state.pendingRotation);
  return generateBoardCoordinates().filter(
    (id) =>
      id !== state.selectedTileId &&
      placementError(moved, id, state.board, {
        ignoreTileId: state.selectedTileId ?? undefined,
        lastPiece: false,
      }) === null,
  );
}

export type GameAction =
  | { type: 'place'; pieceId: number; tileId: string; rotation: Rotation }
  | { type: 'move'; from: string; to: string; rotation: Rotation }
  | { type: 'remove'; tileId: string };

const ROTATIONS: Rotation[] = [0, 1, 2, 3, 4, 5];

export function listLegalActions(state: GameState): GameAction[] {
  if (state.winner) return [];
  const player = state.currentPlayer;
  const actions: GameAction[] = [];
  const mustOpen = !state.players[player].openedWithQudak;
  const reserve = reservePieces(state, player);
  const hand = mustOpen ? reserve.filter((piece) => piece.name === 'Qudak') : reserve;
  const lastPiece = reserve.length === 1;
  const tiles = generateBoardCoordinates();

  for (const piece of hand) {
    for (const rotation of ROTATIONS) {
      const placed = withRotation(piece, rotation);
      for (const tileId of tiles) {
        if (placementError(placed, tileId, state.board, { lastPiece }) === null) {
          actions.push({ type: 'place', pieceId: piece.id, tileId, rotation });
        }
      }
    }
  }

  for (const tile of Object.values(state.board)) {
    if (!tile.piece || tile.piece.player !== player) continue;
    actions.push({ type: 'remove', tileId: tile.id });
    if (state.players[player].lastMovedPieceId === tile.piece.id) continue;
    for (const rotation of ROTATIONS) {
      const moved = withRotation(tile.piece, rotation);
      for (const dest of tiles) {
        if (dest === tile.id) continue;
        if (
          placementError(moved, dest, state.board, {
            ignoreTileId: tile.id,
            lastPiece: false,
          }) === null
        ) {
          actions.push({ type: 'move', from: tile.id, to: dest, rotation });
        }
      }
    }
  }

  return actions;
}

export function applyAction(state: GameState, action: GameAction): ActionResult {
  if (action.type === 'place') {
    const selected = selectHandPiece(state, action.pieceId);
    return placeSelected({ ...selected, pendingRotation: action.rotation }, action.tileId);
  }
  if (action.type === 'move') {
    const selected = selectBoardTile(state, action.from);
    return moveSelected({ ...selected, pendingRotation: action.rotation }, action.to);
  }
  const selected = selectBoardTile(state, action.tileId);
  return removeSelected(selected);
}
