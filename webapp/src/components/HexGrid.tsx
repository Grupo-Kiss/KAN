
import React from 'react';
import { Board, Piece } from '../types/game';
import { HexPiece } from './HexPiece';

interface HexagonProps {
  x: number;
  y: number;
  size: number;
  id: string;
  piece: Piece | null;
  isSelected: boolean;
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

  const strokeColor = isSelected ? '#3498db' : '#ecf0f1';
  const strokeWidth = isSelected ? 4 : 2;

  return (
    <g onClick={() => onClick(id)} style={{ cursor: 'pointer' }}>
      <polygon points={points} fill="#2c3e50" stroke={strokeColor} strokeWidth={strokeWidth} />
      {piece && (
        <g transform={`translate(${x}, ${y})`}>
          <HexPiece piece={piece} size={size * 0.9} />
        </g>
      )}
      {/* <text x={x} y={y} fill="white" fontSize="12" textAnchor="middle" dominantBaseline="middle" pointerEvents="none">{id}</text> */}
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

  return (
    <svg width="100%" height="100%" viewBox="-450 -400 900 800">
      <g>
        {Object.values(board).map(tile => {
          const [q, r] = tile.id.split(',').map(Number);
          const x = hexWidth * (q + r / 2);
          const y = (hexHeight * 3 / 4) * r;

          return (
            <Hexagon 
              key={tile.id} 
              x={x} 
              y={y} 
              size={hexSize} 
              id={tile.id} 
              piece={tile.piece} 
              onClick={onTileClick} 
              isSelected={tile.id === selectedTileId}
            />
          );
        })}
      </g>
    </svg>
  );
};
