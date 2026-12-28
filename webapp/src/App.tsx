import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import { HexGrid } from './components/HexGrid';
import { HexPiece } from './components/HexPiece';
import { WelcomeScreen, type PlayMode } from './components/WelcomeScreen';
import { PLAYER_LABEL } from './data/constants';
import { chooseBotAction, type BotDifficulty } from './logic/bot';
import {
  applyAction,
  createInitialGameState,
  legalMoveTiles,
  legalPlaceTiles,
  moveSelected,
  placeSelected,
  removeSelected,
  reservePieces,
  rotatePending,
  selectBoardTile,
  selectHandPiece,
  type ActionResult,
  type GameState,
} from './logic/game-logic';
import type { Piece, Player } from './types/game';

type Screen = 'welcome' | 'game';

interface LogEntry {
  id: number;
  turn: number;
  text: string;
}

interface PlayerPanelProps {
  player: Player;
  label: string;
  game: GameState;
  inputLocked: boolean;
  onSelectPiece: (pieceId: number) => void;
}

function PlayerPanel({ player, label, game, inputLocked, onSelectPiece }: PlayerPanelProps) {
  const active = player === game.currentPlayer && !game.winner;
  const pieces = game.players[player];

  const renderPiece = (piece: Piece) => (
    <button
      key={piece.id}
      type="button"
      className={piece.id === game.selectedHandPieceId ? 'piece-btn selected' : 'piece-btn'}
      onClick={() => onSelectPiece(piece.id)}
      disabled={player !== game.currentPlayer || Boolean(game.winner) || inputLocked}
    >
      <svg viewBox="-28 -28 56 56" width="48" height="48">
        <HexPiece piece={piece} size={22} />
      </svg>
      <span>{piece.name}</span>
    </button>
  );

  return (
    <aside className={`side-panel ${player}${active ? ' active' : ''}`}>
      <div className="hand">
        <h3>
          {label} · {pieces.hand.length} en mano
        </h3>
        <div className="hand-pieces">{pieces.hand.map(renderPiece)}</div>
        <h3 className="flop-title">Flop · {pieces.flop.length}</h3>
        <div className="hand-pieces">
          {pieces.flop.length === 0 && <p className="flop-empty">Sin capturas</p>}
          {pieces.flop.map(renderPiece)}
        </div>
      </div>
    </aside>
  );
}

function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [mode, setMode] = useState<PlayMode | null>(null);
  const [difficulty, setDifficulty] = useState<BotDifficulty>('easy');
  const [game, setGame] = useState<GameState>(createInitialGameState);
  const [botThinking, setBotThinking] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([{ id: 0, turn: 1, text: 'Blancas abren con Qudak.' }]);
  const logEndRef = useRef<HTMLDivElement>(null);
  const logIdRef = useRef(1);

  const botTurn = screen === 'game' && mode === 'bot' && game.currentPlayer === 'black' && !game.winner;
  const inputLocked = botTurn || botThinking;

  const highlights = useMemo(() => {
    if (game.winner || inputLocked) return [];
    if (game.selectedTileId) return legalMoveTiles(game);
    if (game.selectedHandPieceId !== null) return legalPlaceTiles(game);
    return [];
  }, [game, inputLocked]);

  const selectedHand = reservePieces(game, game.currentPlayer).find(
    (piece) => piece.id === game.selectedHandPieceId,
  );

  const appendLog = (turn: number, text: string) => {
    const id = logIdRef.current;
    logIdRef.current += 1;
    setLog((entries) => [...entries, { id, turn, text }]);
  };

  const resetMatch = () => {
    setGame(createInitialGameState());
    setBotThinking(false);
    logIdRef.current = 1;
    setLog([{ id: 0, turn: 1, text: 'Blancas abren con Qudak.' }]);
  };

  const commitAction = (result: ActionResult, turn: number) => {
    setGame(result.ok ? result.state : { ...game, message: result.error ?? game.message });
    appendLog(turn, result.ok ? result.state.message : (result.error ?? game.message));
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: 'end' });
  }, [log]);

  useEffect(() => {
    if (!botTurn) return;
    setBotThinking(true);
    const delay = difficulty === 'hard' ? 700 : 420;
    const timer = window.setTimeout(() => {
      const action = chooseBotAction(game, difficulty);
      if (action) {
        const result = applyAction(game, action);
        setGame(result.ok ? result.state : { ...game, message: result.error ?? game.message });
        const id = logIdRef.current;
        logIdRef.current += 1;
        setLog((entries) => [
          ...entries,
          { id, turn: game.turn, text: result.ok ? result.state.message : (result.error ?? game.message) },
        ]);
      } else {
        const text = 'El Bot no encontro una jugada legal.';
        setGame({ ...game, message: text });
        const id = logIdRef.current;
        logIdRef.current += 1;
        setLog((entries) => [...entries, { id, turn: game.turn, text }]);
      }
      setBotThinking(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [botTurn, difficulty, game]);

  const startGame = () => {
    if (!mode) return;
    resetMatch();
    setScreen('game');
    window.scrollTo(0, 0);
  };

  const onTileClick = (tileId: string) => {
    if (game.winner || inputLocked) return;
    const tile = game.board[tileId];

    if (tile.piece?.player === game.currentPlayer) {
      setGame(selectBoardTile(game, tileId));
      return;
    }

    if (tile.piece) return;

    if (game.selectedTileId) {
      commitAction(moveSelected(game, tileId), game.turn);
      return;
    }

    if (game.selectedHandPieceId !== null) {
      commitAction(placeSelected(game, tileId), game.turn);
    }
  };

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        selectedMode={mode}
        difficulty={difficulty}
        onSelectMode={setMode}
        onSelectDifficulty={setDifficulty}
        onStart={startGame}
      />
    );
  }

  const currentLabel =
    mode === 'bot' && game.currentPlayer === 'black' ? 'Bot' : PLAYER_LABEL[game.currentPlayer];
  const blackLabel = mode === 'bot' ? 'Bot' : PLAYER_LABEL.black;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}Kan_logo.png`} alt="" className="topbar-logo" />
          <div>
            <p className="eyebrow">KAN</p>
            <h1>{mode === 'bot' ? `Contra el Bot · ${difficulty === 'easy' ? 'Fácil' : 'Difícil'}` : 'Dos jugadores'}</h1>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setScreen('welcome');
              window.scrollTo(0, 0);
            }}
          >
            Menú
          </button>
          <button type="button" onClick={resetMatch}>
            Nueva partida
          </button>
        </div>
      </header>

      <main className="layout">
        <PlayerPanel
          player="black"
          label={blackLabel}
          game={game}
          inputLocked={inputLocked}
          onSelectPiece={(pieceId) => setGame(selectHandPiece(game, pieceId))}
        />

        <section className="center-column">
          <div className="status-bar">
            <div>
              <p>Turno {game.turn}</p>
              <h2>{game.winner ? 'Partida terminada' : currentLabel}</h2>
            </div>
            <div className="controls">
              <button
                type="button"
                onClick={() => setGame(rotatePending(game, -1))}
                disabled={Boolean(game.winner) || inputLocked}
              >
                Rotar izquierda
              </button>
              <button
                type="button"
                onClick={() => setGame(rotatePending(game, 1))}
                disabled={Boolean(game.winner) || inputLocked}
              >
                Rotar derecha
              </button>
              <button
                type="button"
                onClick={() => {
                  const result = removeSelected(game);
                  commitAction(result, game.turn);
                }}
                disabled={Boolean(game.winner) || inputLocked || !game.selectedTileId}
              >
                Quitar ficha
              </button>
            </div>
            {selectedHand && !inputLocked && (
              <div className="preview">
                <p>Vista previa: {selectedHand.name}</p>
                <svg viewBox="-40 -40 80 80" width="56" height="56">
                  <HexPiece piece={selectedHand} size={26} previewRotation={game.pendingRotation} />
                </svg>
              </div>
            )}
          </div>

          <div className="board-panel">
            <HexGrid
              board={game.board}
              selectedTileId={game.selectedTileId}
              highlightIds={highlights}
              previewRotation={game.pendingRotation}
              onTileClick={onTileClick}
              locked={inputLocked}
            />
          </div>

          <section className="console" aria-live="polite" aria-label="Consola de la partida">
            <h2>Consola</h2>
            <ol>
              {log.map((entry) => (
                <li key={entry.id}>
                  <span>T{entry.turn}</span>
                  {entry.text}
                </li>
              ))}
              {botThinking && (
                <li>
                  <span>T{game.turn}</span>
                  El Bot esta pensando...
                </li>
              )}
            </ol>
            <div ref={logEndRef} />
          </section>
        </section>

        <PlayerPanel
          player="white"
          label={PLAYER_LABEL.white}
          game={game}
          inputLocked={inputLocked}
          onSelectPiece={(pieceId) => setGame(selectHandPiece(game, pieceId))}
        />
      </main>
    </div>
  );
}

export default App;
