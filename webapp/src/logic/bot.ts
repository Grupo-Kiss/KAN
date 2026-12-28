import type { Player } from '../types/game.ts';
import {
  applyAction,
  findQudakOnBoard,
  invadedSides,
  listLegalActions,
  piecesOnBoard,
  type GameAction,
  type GameState,
} from './game-logic.ts';

export type BotDifficulty = 'easy' | 'hard';

function opponentOf(player: Player): Player {
  return player === 'white' ? 'black' : 'white';
}

function pickRandom<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

function scoreState(state: GameState, me: Player): number {
  if (state.winner === me) return 100000;
  if (state.winner && state.winner !== me) return -100000;

  const opponent = opponentOf(me);
  let score = 0;
  const myPieces = piecesOnBoard(state.board, me);
  const oppPieces = piecesOnBoard(state.board, opponent);
  score += myPieces.length * 45;
  score -= oppPieces.length * 45;
  score += (11 - state.players[me].hand.length - state.players[me].flop.length) * 8;
  score -= (11 - state.players[opponent].hand.length - state.players[opponent].flop.length) * 8;
  const myQudak = findQudakOnBoard(state.board, me);
  if (myQudak) {
    const tile = Object.values(state.board).find((item) => item.piece?.id === myQudak.id);
    if (tile) score -= invadedSides(state.board, tile.id, opponent) * 90;
  } else if (
    !state.players[me].hand.some((piece) => piece.name === 'Qudak') &&
    !state.players[me].flop.some((piece) => piece.name === 'Qudak')
  ) {
    score -= 8000;
  }

  const oppQudak = findQudakOnBoard(state.board, opponent);
  if (oppQudak) {
    const tile = Object.values(state.board).find((item) => item.piece?.id === oppQudak.id);
    if (tile) score += invadedSides(state.board, tile.id, me) * 110;
  }

  if (state.players[me].hand.length + state.players[me].flop.length === 1) score += 30;
  if (state.players[opponent].hand.length + state.players[opponent].flop.length === 1) score -= 40;

  return score;
}

function chooseEasy(actions: GameAction[], random: () => number): GameAction {
  const places = actions.filter((action) => action.type === 'place');
  if (places.length > 0 && random() < 0.82) return pickRandom(places, random);
  const moves = actions.filter((action) => action.type === 'move');
  if (moves.length > 0 && random() < 0.7) return pickRandom(moves, random);
  return pickRandom(actions, random);
}

function chooseHard(state: GameState, actions: GameAction[], random: () => number): GameAction {
  const me = state.currentPlayer;
  const ranked = actions
    .map((action) => {
      const result = applyAction(state, action);
      return { action, next: result.state, score: scoreState(result.state, me) };
    })
    .sort((a, b) => b.score - a.score);

  const winning = ranked.find((item) => item.next.winner === me);
  if (winning) return winning.action;

  const pool = ranked.slice(0, Math.min(6, ranked.length));
  let best = pool[0];
  let bestScore = -Infinity;

  for (const candidate of pool) {
    let replyScore = candidate.score;
    if (!candidate.next.winner) {
      const replies = listLegalActions(candidate.next);
      if (replies.length > 0) {
        let worst = Infinity;
        for (const reply of replies) {
          const replied = applyAction(candidate.next, reply);
          if (replied.state.winner && replied.state.winner !== me) {
            worst = -100000;
            break;
          }
          worst = Math.min(worst, scoreState(replied.state, me));
        }
        replyScore = worst;
      }
    }
    if (replyScore > bestScore || (replyScore === bestScore && random() < 0.35)) {
      bestScore = replyScore;
      best = candidate;
    }
  }

  return best.action;
}

export function chooseBotAction(
  state: GameState,
  difficulty: BotDifficulty,
  random: () => number = Math.random,
): GameAction | null {
  const actions = listLegalActions(state);
  if (actions.length === 0) return null;
  if (difficulty === 'easy') return chooseEasy(actions, random);
  return chooseHard(state, actions, random);
}
