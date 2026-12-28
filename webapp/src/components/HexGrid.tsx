import type { Board } from '../types/game';
import { axialToPixel, parseTileId } from '../logic/grid-utils';
import { HexPiece } from './HexPiece';

interface HexGridProps {
  board: Board;
  selectedTileId: string | null;
  highlightIds: string[];
  previewRotation?: number;
  locked?: boolean;
  onTileClick: (id: string) => void;
}

function hexPoints(x: number, y: number, size: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = ((60 * i - 90) * Math.PI) / 180;
    return `${x + size * Math.cos(angle)},${y + size * Math.sin(angle)}`;
  }).join(' ');
}

export function HexGrid({
  board,
  selectedTileId,
  highlightIds,
  previewRotation,
  locked = false,
  onTileClick,
}: HexGridProps) {
  const size = 46;
  const highlights = new Set(highlightIds);

  return (
    <svg className="board" viewBox="-400 -360 800 720" role="img" aria-label="Tablero de KAN">
      {Object.values(board).map((tile) => {
        const { q, r } = parseTileId(tile.id);
        const { x, y } = axialToPixel(q, r, size);
        const selected = tile.id === selectedTileId;
        const highlight = highlights.has(tile.id);
        return (
          <g
            key={tile.id}
            role="button"
            aria-label={`Casilla ${tile.id}`}
            onClick={() => {
              if (!locked) onTileClick(tile.id);
            }}
            style={{ cursor: locked ? 'default' : 'pointer' }}
          >
            <polygon
              points={hexPoints(x, y, size)}
              fill={highlight ? '#3f6a4a' : '#1c2836'}
              stroke={selected ? '#f0c36a' : highlight ? '#d7c08a' : '#8d7a55'}
              strokeWidth={selected ? 4 : 2}
            />
            {tile.piece && (
              <g transform={`translate(${x}, ${y})`}>
                <HexPiece
                  piece={tile.piece}
                  size={size * 0.9}
                  previewRotation={selected ? previewRotation : undefined}
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
