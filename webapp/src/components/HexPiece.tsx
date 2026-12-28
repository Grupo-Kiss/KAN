import { COLOR_FILL } from '../data/constants';
import type { Piece } from '../types/game';

interface HexPieceProps {
  piece: Piece;
  size: number;
  previewRotation?: number;
}

export function HexPiece({ piece, size, previewRotation }: HexPieceProps) {
  const rotation = previewRotation ?? piece.rotation;
  const points = Array.from({ length: 6 }, (_, i) => {
    const angle = ((60 * i - 90) * Math.PI) / 180;
    return { x: size * Math.cos(angle), y: size * Math.sin(angle) };
  });

  return (
    <g transform={`rotate(${rotation * 60})`}>
      {piece.colors.map((color, i) => {
        const p1 = points[i];
        const p2 = points[(i + 1) % 6];
        return (
          <path
            key={`${piece.id}-${i}`}
            d={`M 0,0 L ${p1.x},${p1.y} L ${p2.x},${p2.y} Z`}
            fill={COLOR_FILL[color]}
            stroke="#f4f1ea"
            strokeWidth="0.6"
          />
        );
      })}
      <circle r={size * 0.34} fill={piece.player === 'white' ? '#f7f4ee' : '#1b1b1b'} />
      {piece.name === 'Qudak' && (
        <text
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={size * 0.28}
          fill={piece.player === 'white' ? '#1b1b1b' : '#f7f4ee'}
        >
          Q
        </text>
      )}
    </g>
  );
}
