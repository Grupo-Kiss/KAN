
import React from 'react';
import { Piece } from '../types/game';
import { HexPiece } from './HexPiece';

// Define las propiedades para una única casilla hexagonal
interface HexagonProps {
  x: number;
  y: number;
  size: number;
  id: string;
  piece: Piece | null; // La casilla puede contener una pieza o estar vacía
}

const Hexagon: React.FC<HexagonProps> = ({ x, y, size, id, piece }) => {
  const points = [
    [0, -size],
    [size * Math.sqrt(3) / 2, -size / 2],
    [size * Math.sqrt(3) / 2, size / 2],
    [0, size],
    [-size * Math.sqrt(3) / 2, size / 2],
    [-size * Math.sqrt(3) / 2, -size / 2],
  ].map(p => `${p[0] + x},${p[1] + y}`).join(' ');

  return (
    <g>
      <polygon points={points} fill="#2c3e50" stroke="#ecf0f1" strokeWidth="2" />
      {/* Si la casilla tiene una pieza, la dibujamos encima */}
      {piece && (
        <g transform={`translate(${x}, ${y})`}>
          <HexPiece piece={piece} size={size * 0.9} />
        </g>
      )}
      <text x={x} y={y} fill="white" fontSize="20" textAnchor="middle" dominantBaseline="middle" pointerEvents="none">{id}</text>
    </g>
  );
};

export const HexGrid: React.FC = () => {
  const hexSize = 50;
  const hexWidth = Math.sqrt(3) * hexSize;
  const hexHeight = 2 * hexSize;
  const rows = [4, 5, 6, 7, 6, 5, 4];
  let idCounter = 0;

  // --- PIEZA DE PRUEBA ---
  const testPiece: Piece = {
    id: 1,
    player: 'white',
    colors: ['red', 'green', 'blue', 'yellow', 'purple', 'orange'],
    rotation: 1, // La rotaremos 60 grados para probar
  };
  // ----------------------

  return (
    <svg width="100%" height="100%" viewBox="-450 -400 900 800">
      <g>
        {rows.map((cols, rowIndex) => {
          const yOffset = (rowIndex - 3) * (hexHeight * 3 / 4);
          return Array.from({ length: cols }).map((_, colIndex) => {
            const xOffset = (colIndex - (cols - 1) / 2) * hexWidth;
            idCounter++;
            
            // Colocamos la pieza de prueba en la casilla central (ID 19)
            const pieceToShow = idCounter === 19 ? testPiece : null;

            return <Hexagon key={idCounter} x={xOffset} y={yOffset} size={hexSize} id={String(idCounter)} piece={pieceToShow} />;
          });
        })}
      </g>
    </svg>
  );
};
