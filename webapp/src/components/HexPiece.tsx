
import React from 'react';
import { Piece } from '../types/game';

interface HexPieceProps {
  piece: Piece;
  size: number;
}

export const HexPiece: React.FC<HexPieceProps> = ({ piece, size }) => {
  const { colors, rotation } = piece;

  // El centro del hexágono
  const center = { x: 0, y: 0 };

  // Calcula los 6 puntos de las esquinas del hexágono
  const points = Array.from({ length: 6 }, (_, i) => {
    const angle_deg = 60 * i - 90; // Empezamos desde la parte superior
    const angle_rad = (Math.PI / 180) * angle_deg;
    return {
      x: center.x + size * Math.cos(angle_rad),
      y: center.y + size * Math.sin(angle_rad),
    };
  });

  return (
    // Aplicamos la rotación al grupo completo de triángulos
    <g transform={`rotate(${rotation * 60}, ${center.x}, ${center.y})`}>
      {colors.map((color, i) => {
        const p1 = points[i];
        const p2 = points[(i + 1) % 6];
        // Dibuja un triángulo desde el centro a dos puntos de la esquina
        const pathData = `M ${center.x},${center.y} L ${p1.x},${p1.y} L ${p2.x},${p2.y} Z`;
        return <path key={i} d={pathData} fill={color === 'grey' ? '#555' : color} stroke="#fff" strokeWidth="0.5" />;
      })}
    </g>
  );
};
