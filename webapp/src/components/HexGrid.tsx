
import React from 'react';

// Define las propiedades para un único hexágono
interface HexagonProps {
  x: number;
  y: number;
  size: number;
  id: string;
}

const Hexagon: React.FC<HexagonProps> = ({ x, y, size, id }) => {
  // Calcula los 6 puntos de las esquinas del hexágono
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
      <text x={x} y={y} fill="white" fontSize="20" textAnchor="middle" dominantBaseline="middle">{id}</text>
    </g>
  );
};

export const HexGrid: React.FC = () => {
  const hexSize = 50;
  const hexWidth = Math.sqrt(3) * hexSize;
  const hexHeight = 2 * hexSize;
  const rows = [4, 5, 6, 7, 6, 5, 4]; // Número de hexágonos en cada fila
  let idCounter = 0;

  return (
    <svg width="100%" height="100%" viewBox="-450 -400 900 800">
      <g>
        {rows.map((cols, rowIndex) => {
          const yOffset = (rowIndex - 3) * (hexHeight * 3 / 4);
          return Array.from({ length: cols }).map((_, colIndex) => {
            const xOffset = (colIndex - (cols - 1) / 2) * hexWidth;
            idCounter++;
            return <Hexagon key={idCounter} x={xOffset} y={yOffset} size={hexSize} id={String(idCounter)} />;
          });
        })}
      </g>
    </svg>
  );
};
