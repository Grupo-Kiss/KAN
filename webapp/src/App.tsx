import { useState } from 'react';
import './App.css';
import { HexGrid } from './components/HexGrid';
import { GameState, createInitialGameState, isPlacementValid, checkForCaptures } from './logic/game-logic';

function App() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());

  const { board, currentPlayer, selectedTileId, turn } = gameState;

  const handleTileClick = (tileId: string) => {
    const clickedTile = board[tileId];

    // --- Mover una ficha seleccionada ---
    if (selectedTileId) {
      const selectedTile = board[selectedTileId];
      const pieceToMove = selectedTile.piece!;

      if (!clickedTile.piece) {
        if (!isPlacementValid(pieceToMove, tileId, board)) return;

        let newBoard = { ...board };
        newBoard[selectedTileId] = { ...selectedTile, piece: null };
        newBoard[tileId] = { ...clickedTile, piece: pieceToMove };

        // Comprobar capturas después del movimiento
        newBoard = checkForCaptures(newBoard, tileId, currentPlayer);

        setGameState({
          ...gameState,
          board: newBoard,
          selectedTileId: null,
          currentPlayer: currentPlayer === 'white' ? 'black' : 'white',
          turn: gameState.turn + 1,
        });
      } else if (clickedTile.piece.player === currentPlayer) {
        setGameState({ ...gameState, selectedTileId: tileId });
      } else if (tileId === selectedTileId) {
        setGameState({ ...gameState, selectedTileId: null });
      }
    } 
    // --- No hay ficha seleccionada ---
    else {
      if (clickedTile.piece && clickedTile.piece.player === currentPlayer) {
        setGameState({ ...gameState, selectedTileId: tileId });
      } 
      // --- Colocar una nueva ficha ---
      else if (!clickedTile.piece) {
        const playerHand = gameState.players[currentPlayer].hand;
        if (playerHand.length === 0) return;

        const pieceToPlace = playerHand[0];
        if (!isPlacementValid(pieceToPlace, tileId, board)) return;

        const newHand = playerHand.slice(1);
        let newBoard = { ...board };
        newBoard[tileId] = { ...clickedTile, piece: pieceToPlace };

        // Comprobar capturas después de colocar
        newBoard = checkForCaptures(newBoard, tileId, currentPlayer);

        setGameState({
          ...gameState,
          board: newBoard,
          players: { ...gameState.players, [currentPlayer]: { hand: newHand } },
          currentPlayer: currentPlayer === 'white' ? 'black' : 'white',
          turn: gameState.turn + 1,
        });
      }
    }
  };

  return (
    <div className="App">
      <div className="game-info">
        <h2>Turno: {turn}</h2>
        <h3>Jugador Actual: <span style={{ color: currentPlayer }}>{currentPlayer.toUpperCase()}</span></h3>
      </div>
      <HexGrid board={board} onTileClick={handleTileClick} selectedTileId={selectedTileId} />
    </div>
  );
}

export default App;
