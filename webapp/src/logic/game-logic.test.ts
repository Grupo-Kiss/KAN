import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyCaptures,
  createInitialGameState,
  evaluateWinner,
  hasFlower,
  placeSelected,
  placementError,
  moveSelected,
  selectBoardTile,
  selectHandPiece,
} from './game-logic.ts';
import { generateBoardCoordinates } from './grid-utils.ts';
import type { Board, Piece } from '../types/game.ts';

function qudak(player: 'white' | 'black', id: number): Piece {
  return {
    id,
    name: 'Qudak',
    player,
    colors: ['green', 'purple', 'red', 'yellow', 'blue', 'grey'],
    rotation: 0,
  };
}

describe('KAN rules', () => {
  it('creates a 37-cell board and 11 pieces per player', () => {
    const state = createInitialGameState();
    assert.equal(generateBoardCoordinates().length, 37);
    assert.equal(state.players.white.hand.length, 11);
    assert.equal(state.players.black.hand.length, 11);
    assert.equal(state.players.white.hand[0].name, 'Qudak');
  });

  it('forces both players to open with Qudak', () => {
    let state = createInitialGameState();
    const temuyin = state.players.white.hand.find((piece) => piece.name === 'Temuyin');
    assert.ok(temuyin);
    state = selectHandPiece(state, temuyin.id);
    assert.equal(state.selectedHandPieceId, state.players.white.hand[0].id);

    const opened = placeSelected(state, '0,0');
    assert.equal(opened.ok, true);
    assert.equal(opened.state.currentPlayer, 'black');
    assert.equal(opened.state.players.black.openedWithQudak, false);
  });

  it('does not award a Qudak win while the rival Qudak is still in hand', () => {
    const opened = placeSelected(createInitialGameState(), '0,0');
    assert.equal(opened.ok, true);
    assert.equal(opened.state.winner, null);
  });

  it('rejects adjacent colors that do not match', () => {
    const board: Board = Object.fromEntries(
      generateBoardCoordinates().map((id) => [id, { id, piece: null }]),
    );
    board['0,0'] = { id: '0,0', piece: qudak('white', 1) };
    const other = qudak('black', 2);
    const error = placementError(other, '1,0', board, { lastPiece: false });
    assert.equal(error, 'Los colores no coinciden: blue con purple.');
  });

  it('accepts adjacent colors that match after rotation', () => {
    const board: Board = Object.fromEntries(
      generateBoardCoordinates().map((id) => [id, { id, piece: null }]),
    );
    board['0,0'] = { id: '0,0', piece: qudak('white', 1) };
    const other = { ...qudak('black', 2), rotation: 3 as const };
    const error = placementError(other, '1,0', board, { lastPiece: false });
    assert.equal(error, null);
  });

  it('captures a piece invaded on two sides', () => {
    const board: Board = Object.fromEntries(
      generateBoardCoordinates().map((id) => [id, { id, piece: null }]),
    );
    board['0,0'] = {
      id: '0,0',
      piece: { ...qudak('black', 9), name: 'Guyuk' },
    };
    board['1,-1'] = { id: '1,-1', piece: qudak('white', 1) };
    board['1,0'] = { id: '1,0', piece: { ...qudak('white', 2), name: 'Batu' } };
    const result = applyCaptures(board, 'white');
    assert.equal(result.captured.length, 1);
    assert.equal(result.board['0,0'].piece, null);
  });

  it('sends a captured piece to the flop so it can be placed again', () => {
    const reds = ['red', 'red', 'red', 'red', 'red', 'red'] as Piece['colors'];
    const state = createInitialGameState();
    state.players.white.openedWithQudak = true;
    state.players.black.openedWithQudak = true;
    state.board['0,0'] = {
      id: '0,0',
      piece: { id: 9, name: 'Guyuk', player: 'black', colors: reds, rotation: 0 },
    };
    state.board['1,-1'] = {
      id: '1,-1',
      piece: { id: 1, name: 'Qudak', player: 'white', colors: reds, rotation: 0 },
    };
    const batu = { id: 2, name: 'Batu', player: 'white' as const, colors: reds, rotation: 0 as const };
    const extra = { id: 3, name: 'Mongke', player: 'white' as const, colors: reds, rotation: 0 as const };
    state.players.white.hand = [batu, extra];
    state.players.black.hand = [];
    state.currentPlayer = 'white';
    state.selectedHandPieceId = batu.id;
    const placed = placeSelected(state, '1,0');
    assert.equal(placed.ok, true);
    assert.equal(placed.state.board['0,0'].piece, null);
    assert.equal(placed.state.players.black.flop.some((piece) => piece.name === 'Guyuk'), true);
  });

  it('rejects placing a piece that touches two opponent pieces', () => {
    const board: Board = Object.fromEntries(
      generateBoardCoordinates().map((id) => [id, { id, piece: null }]),
    );
    board['0,0'] = { id: '0,0', piece: qudak('black', 1) };
    board['1,-1'] = { id: '1,-1', piece: { ...qudak('black', 2), name: 'Batu' } };
    const error = placementError(qudak('white', 3), '1,0', board, { lastPiece: false });
    assert.equal(error, 'No se puede ubicar una ficha que toque dos fichas del adversario.');
  });

  it('wins when a player has no pieces left in hand or flop', () => {
    const state = createInitialGameState();
    state.players.white.hand = [];
    state.players.white.flop = [];
    const result = evaluateWinner(state, 'white');
    assert.equal(result?.reason, 'pieces');
  });

  it('blocks the last piece from touching an opponent piece', () => {
    const board: Board = Object.fromEntries(
      generateBoardCoordinates().map((id) => [id, { id, piece: null }]),
    );
    board['0,0'] = { id: '0,0', piece: qudak('black', 1) };
    const last = { ...qudak('white', 2), rotation: 3 as const };
    const error = placementError(last, '1,0', board, { lastPiece: true });
    assert.equal(error, 'La ultima pieza no puede tocar una pieza del adversario.');
  });

  it('detects the Gran Kan flower only when Qudak is in the seven pieces', () => {
    const board: Board = Object.fromEntries(
      generateBoardCoordinates().map((id) => [id, { id, piece: null }]),
    );
    const ring = ['1,-1', '1,0', '0,1', '-1,1', '-1,0', '0,-1'];
    board['0,0'] = { id: '0,0', piece: { ...qudak('white', 1), name: 'Mongke' } };
    ring.forEach((id, index) => {
      board[id] = {
        id,
        piece: { ...qudak('white', index + 2), name: index === 0 ? 'Qudak' : `P${index}` },
      };
    });
    assert.equal(hasFlower(board, 'white'), true);

    board['1,-1'] = { id: '1,-1', piece: { ...qudak('white', 2), name: 'Batu' } };
    assert.equal(hasFlower(board, 'white'), false);
  });

  it('forbids moving the same piece on the next turn', () => {
    const reds = ['red', 'red', 'red', 'red', 'red', 'red'] as Piece['colors'];
    const state = createInitialGameState();
    state.players.white.openedWithQudak = true;
    state.players.black.openedWithQudak = true;
    state.players.white.hand = [
      { id: 30, name: 'Mongke', player: 'white', colors: reds, rotation: 0 },
    ];
    state.players.black.hand = [
      { id: 31, name: 'Batu', player: 'black', colors: reds, rotation: 0 },
      { id: 32, name: 'Mongke', player: 'black', colors: reds, rotation: 0 },
    ];
    state.board['0,0'] = {
      id: '0,0',
      piece: { id: 1, name: 'Qudak', player: 'white', colors: reds, rotation: 0 },
    };
    state.board['2,0'] = {
      id: '2,0',
      piece: { id: 2, name: 'Guyuk', player: 'white', colors: reds, rotation: 0 },
    };
    state.board['0,2'] = {
      id: '0,2',
      piece: { id: 11, name: 'Qudak', player: 'black', colors: reds, rotation: 0 },
    };
    state.currentPlayer = 'white';

    const firstMove = moveSelected(selectBoardTile(state, '0,0'), '1,0');
    assert.equal(firstMove.ok, true);
    assert.equal(firstMove.state.players.white.lastMovedPieceId, 1);

    const blackPlace = placeSelected(
      { ...firstMove.state, selectedHandPieceId: 31, pendingRotation: 0 },
      '0,3',
    );
    assert.equal(blackPlace.ok, true);
    assert.equal(blackPlace.state.currentPlayer, 'white');

    const repeat = moveSelected(selectBoardTile(blackPlace.state, '1,0'), '1,-1');
    assert.equal(repeat.ok, false);
    assert.equal(repeat.error, 'No se puede repetir la jugada: hay que mover otra pieza.');

    const other = moveSelected(selectBoardTile(blackPlace.state, '2,0'), '2,-1');
    assert.equal(other.ok, true);
    assert.equal(other.state.players.white.lastMovedPieceId, 2);
  });
});
