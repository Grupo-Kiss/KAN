import { useState } from 'react';
import './App.css';
import { HexGrid } from './components/HexGrid';
import { GameState, createInitialGameState, isPlacementValid } from './logic/game-logic';

function App() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());

  const { board, currentPlayer, selectedTileId } = gameState;

  const handleTileClick = (tileId: string) => {
    const clickedTile = board[tileId];

    // Caso 1: Hay una ficha seleccionada
    if (selectedTileId) {
      const selectedTile = board[selectedTileId];
      const pieceToMove = selectedTile.piece!;

      // 1a: Mover a una casilla vacía
      if (!clickedTile.piece) {
        if (!isPlacementValid(pieceToMove, tileId, board)) {
          console.log('Invalid move: Color mismatch.');
          return;
        }
        const newBoard = { ...board };
        newBoard[selectedTileId] = { ...selectedTile, piece: null }; // Vaciar la casilla original
        newBoard[tileId] = { ...clickedTile, piece: pieceToMove }; // Poner la ficha en la nueva casilla

        setGameState({
          ...gameState,
          board: newBoard,
          selectedTileId: null, // Deseleccionar después de mover
          currentPlayer: currentPlayer === 'white' ? 'black' : 'white',
          turn: gameState.turn + 1,
        });
      } 
      // 1b: Cambiar selección a otra ficha propia
      else if (clickedTile.piece.player === currentPlayer) {
        setGameState({ ...gameState, selectedTileId: tileId });
      }
      // 1c: Deseleccionar haciendo clic de nuevo en la misma ficha
      else if (tileId === selectedTileId) {
        setGameState({ ...gameState, selectedTileId: null });
      }
    } 
    // Caso 2: No hay ficha seleccionada
    else {
      // 2a: Seleccionar una ficha propia
      if (clickedTile.piece && clickedTile.piece.player === currentPlayer) {
        setGameState({ ...gameState, selectedTileId: tileId });
      } 
      // 2b: Colocar una nueva ficha de la mano en una casilla vacía (lógica anterior)
      else if (!clickedTile.piece) {
        const playerHand = gameState.players[currentPlayer].hand;
        if (playerHand.length === 0) return;

        const pieceToPlace = playerHand[0];
        if (!isPlacementValid(pieceToPlace, tileId, board)) {
          console.log('Invalid placement: Color mismatch.');
          return;
        }

        const newHand = playerHand.slice(1);
        const newBoard = { ...board };
        newBoard[tileId] = { ...clickedTile, piece: pieceToPlace };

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
      <HexGrid board={board} onTileClick={handleTileClick} selectedTileId={selectedTileId} />
    </div>
  );
}

export default App;
