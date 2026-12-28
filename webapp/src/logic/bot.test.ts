import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { chooseBotAction } from './bot.ts';
import { applyAction, createInitialGameState, listLegalActions, placeSelected } from './game-logic.ts';

describe('KAN bot', () => {
  it('opens with a legal Qudak placement', () => {
    const state = createInitialGameState();
    const action = chooseBotAction(state, 'easy', () => 0.2);
    assert.ok(action);
    assert.equal(action.type, 'place');
    const result = applyAction(state, action);
    assert.equal(result.ok, true);
    assert.equal(result.state.players.white.openedWithQudak, true);
  });

  it('hard bot answers after the opening move', () => {
    const opened = placeSelected(createInitialGameState(), '0,0');
    assert.equal(opened.ok, true);
    const action = chooseBotAction(opened.state, 'hard', () => 0.1);
    assert.ok(action);
    const legal = listLegalActions(opened.state);
    assert.ok(legal.some((item) => JSON.stringify(item) === JSON.stringify(action)));
    const result = applyAction(opened.state, action);
    assert.equal(result.ok, true);
    assert.equal(result.state.players.black.openedWithQudak, true);
  });
});
