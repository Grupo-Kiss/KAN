
import React from 'react';
import { Board, Piece } from '../types/game';
import { HexPiece } from './HexPiece';

// Define las propiedades para una única casilla hexagonal
interface HexagonProps {
  x: number;
  y: number;
  size: number;
  id: string;
  piece: Piece | null;
  isSelected: boolean; // Nuevo: para saber si esta casilla está seleccionada
  onClick: (id: string) => void;
}

const Hexagon: React.FC<HexagonProps> = ({ x, y, size, id, piece, isSelected, onClick }) => {
  const points = [
    [0, -size],
    [size * Math.sqrt(3) / 2, -size / 2],
    [size * Math.sqrt(3) / 2, size / 2],
    [0, size],
    [-size * Math.sqrt(3) / 2, size / 2],
    [-size * Math.sqrt(3) / 2, -size / 2],
  ].map(p => `${p[0] + x},${p[1] + y}`).join(' ');

  const strokeColor = isSelected ? '#3498db' : '#ecf0f1'; // Azul si está seleccionada
  const strokeWidth = isSelected ? 4 : 2;

  return (
    <g onClick={() => onClick(id)} style={{ cursor: 'pointer' }}>
      <polygon points={points} fill="#2c3e50" stroke={strokeColor} strokeWidth={strokeWidth} />
      {piece && (
        <g transform={`translate(${x}, ${y})`}>
          <HexPiece piece={piece} size={size * 0.9} />
        </g>
      )}
      <text x={x} y={y} fill="white" fontSize="20" textAnchor="middle" dominantBaseline="middle" pointerEvents="none">{id}</text>
    </g>
  );
};

interface HexGridProps {
  board: Board;
  onTileClick: (id: string) => void;
  selectedTileId: string | null;
}

export const HexGrid: React.FC<HexGridProps> = ({ board, onTileClick, selectedTileId }) => {
  const hexSize = 50;
  const hexWidth = Math.sqrt(3) * hexSize;
  const hexHeight = 2 * hexSize;
  const rows = [4, 5, 6, 7, 6, 5, 4];
  let idCounter = 0;

  return (
    <svg width="100%" height="100%" viewBox="-450 -400 900 800">
      <g>
        {rows.map((cols, rowIndex) => {
          const yOffset = (rowIndex - 3) * (hexHeight * 3 / 4);
          return Array.from({ length: cols }).map((_, colIndex) => {
            const xOffset = (colIndex - (cols - 1) / 2) * hexWidth;
            idCounter++;
            const tileId = String(idCounter);
            const tile = board[tileId];

            return (
              <Hexagon 
                key={tileId} 
                x={xOffset} 
                y={yOffset} 
                size={hexSize} 
                id={tileId} 
                piece={tile.piece} 
                onClick={onTileClick} 
                isSelected={tileId === selectedTileId}
              />
            );
          });
        })}
      </g>
    </svg>
  );
};
