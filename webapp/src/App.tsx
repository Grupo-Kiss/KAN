import { useState, useEffect } from 'react';
import './App.css';
import { HexGrid } from './components/HexGrid';
import { GameState, createInitialGameState, isPlacementValid, checkForCaptures, checkForWinner } from './logic/game-logic';

function App() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());

  const { board, currentPlayer, selectedTileId, turn, winner, players } = gameState;

  const handleTileClick = (tileId: string) => {
    if (winner) return; // No hacer nada si ya hay un ganador

    const clickedTile = board[tileId];

    if (selectedTileId) {
      const selectedTile = board[selectedTileId];
      const pieceToMove = selectedTile.piece!;

      if (!clickedTile.piece) {
        if (!isPlacementValid(pieceToMove, tileId, board, false)) return;

        let newBoard = { ...board };
        newBoard[selectedTileId] = { ...selectedTile, piece: null };
        newBoard[tileId] = { ...clickedTile, piece: pieceToMove };
        newBoard = checkForCaptures(newBoard, tileId, currentPlayer);

        setGameState(currentState => ({
          ...currentState,
          board: newBoard,
          selectedTileId: null,
          currentPlayer: currentPlayer === 'white' ? 'black' : 'white',
          turn: currentState.turn + 1,
        }));
      } else if (clickedTile.piece.player === currentPlayer) {
        setGameState({ ...gameState, selectedTileId: tileId });
      } else if (tileId === selectedTileId) {
        setGameState({ ...gameState, selectedTileId: null });
      }
    } else {
      if (clickedTile.piece && clickedTile.piece.player === currentPlayer) {
        setGameState({ ...gameState, selectedTileId: tileId });
      } else if (!clickedTile.piece) {
        const playerHand = players[currentPlayer].hand;
        if (playerHand.length === 0) return;

        const isFinalPiece = playerHand.length === 1;
        const pieceToPlace = playerHand[0];
        if (!isPlacementValid(pieceToPlace, tileId, board, isFinalPiece)) return;

        const newHand = playerHand.slice(1);
        let newBoard = { ...board };
        newBoard[tileId] = { ...clickedTile, piece: pieceToPlace };
        newBoard = checkForCaptures(newBoard, tileId, currentPlayer);

        setGameState(currentState => ({
          ...currentState,
          board: newBoard,
          players: { ...players, [currentPlayer]: { hand: newHand } },
          currentPlayer: currentPlayer === 'white' ? 'black' : 'white',
          turn: currentState.turn + 1,
        }));
      }
    }
  };

  // Comprobar si hay un ganador después de cada actualización del estado
  useEffect(() => {
    if (turn > 1) { // No comprobar en el primer renderizado
      const newWinner = checkForWinner(board, players, currentPlayer === 'white' ? 'black' : 'white'); // Comprobar para el jugador que acaba de mover
      if (newWinner) {
        setGameState(currentState => ({ ...currentState, winner: newWinner }));
      }
    }
  }, [turn]);

  return (
    <div className="App">
      <div className="game-info">
        <h2>Turno: {turn}</h2>
        {winner ? (
          <h1 style={{ color: '#f1c40f' }}>¡GANA EL JUGADOR {winner.toUpperCase()}!</h1>
        ) : (
          <h3>Jugador Actual: <span style={{ color: currentPlayer }}>{currentPlayer.toUpperCase()}</span></h3>
        )}
      </div>
      <HexGrid board={board} onTileClick={handleTileClick} selectedTileId={selectedTileId} />
    </div>
  );
}

export default App;
