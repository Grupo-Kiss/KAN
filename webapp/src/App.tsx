import { useState } from 'react';
import './App.css';
import { HexGrid } from './components/HexGrid';
import { GameState, createInitialGameState } from './logic/game-logic';

function App() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());

  const handleTileClick = (tileId: string) => {
    console.log(`Tile clicked: ${tileId}`);

    const tile = gameState.board[tileId];
    if (tile.piece) {
      console.log('Tile is already occupied.');
      return; // No se puede colocar en una casilla ocupada
    }

    const currentPlayer = gameState.currentPlayer;
    const playerHand = gameState.players[currentPlayer].hand;

    if (playerHand.length === 0) {
      console.log('No more pieces in hand.');
      return; // No hay más fichas para colocar
    }

    // Lógica de colocación (simple por ahora)
    const pieceToPlace = playerHand[0]; // Tomamos la primera ficha de la mano
    const newHand = playerHand.slice(1); // La mano sin la ficha colocada

    const newBoard = { ...gameState.board };
    newBoard[tileId] = { ...tile, piece: pieceToPlace };

    // Actualizamos el estado del juego
    setGameState({
      ...gameState,
      board: newBoard,
      players: {
        ...gameState.players,
        [currentPlayer]: { hand: newHand },
      },
      // Pasamos el turno al siguiente jugador
      currentPlayer: currentPlayer === 'white' ? 'black' : 'white',
      turn: gameState.turn + 1,
    });
  };

  return (
    <div className="App">
      <HexGrid board={gameState.board} onTileClick={handleTileClick} />
    </div>
  );
}

export default App;
