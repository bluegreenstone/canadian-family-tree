import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { TreeState } from '../types';

interface Line {
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: 'spine' | 'marriage';
}

interface Props {
  containerRef: RefObject<HTMLDivElement | null>;
  tree: TreeState;
}

/**
 * Absolutely-positioned SVG that draws the vertical lineage spine
 * (lineage card N bottom-center → lineage card N+1 top-center) and the
 * horizontal marriage links (lineage right edge → spouse left edge).
 * Coordinates are measured from the live DOM so lines always attach to
 * card edges exactly. Spouse cards never touch the spine.
 */
export function ConnectorOverlay({ containerRef, tree }: Props) {
  const [lines, setLines] = useState<Line[]>([]);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const rectOf = (key: string) => {
      const el = container.querySelector(`[data-person-card="${key}"]`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        left: r.left - cRect.left,
        right: r.right - cRect.left,
        top: r.top - cRect.top,
        bottom: r.bottom - cRect.top,
        midX: r.left - cRect.left + r.width / 2,
        midY: r.top - cRect.top + r.height / 2,
      };
    };

    const next: Line[] = [];
    tree.generations.forEach((gen, i) => {
      const lineage = rectOf(`lineage-${i}`);
      if (!lineage) return;
      if (gen.spouse) {
        const spouse = rectOf(`spouse-${i}`);
        if (spouse) {
          next.push({
            key: `m-${i}`,
            x1: lineage.right,
            y1: lineage.midY,
            x2: spouse.left,
            y2: lineage.midY,
            kind: 'marriage',
          });
        }
      }
      if (i < tree.generations.length - 1) {
        const child = rectOf(`lineage-${i + 1}`);
        if (child) {
          const coParent = i === 0 && gen.partnerIsCitizen ? rectOf(`spouse-${i}`) : null;
          if (coParent) {
            // Two G0 citizens: a stub descends from each parent to a shared
            // horizontal rail, which drops to the child (T-junction).
            const railY = Math.max(lineage.bottom, coParent.bottom) + (child.top - Math.max(lineage.bottom, coParent.bottom)) / 2;
            next.push(
              { key: `s-${i}-a`, x1: lineage.midX, y1: lineage.bottom, x2: lineage.midX, y2: railY, kind: 'spine' },
              { key: `s-${i}-b`, x1: coParent.midX, y1: coParent.bottom, x2: coParent.midX, y2: railY, kind: 'spine' },
              { key: `s-${i}-rail`, x1: lineage.midX, y1: railY, x2: coParent.midX, y2: railY, kind: 'spine' },
              { key: `s-${i}-drop`, x1: child.midX, y1: railY, x2: child.midX, y2: child.top, kind: 'spine' },
            );
          } else {
            next.push({
              key: `s-${i}`,
              x1: lineage.midX,
              y1: lineage.bottom,
              x2: child.midX,
              y2: child.top,
              kind: 'spine',
            });
          }
        }
      }
    });
    setLines(next);
  }, [containerRef, tree]);

  useLayoutEffect(measure, [measure]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [containerRef, measure]);

  return (
    <svg
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {lines.map((l) => (
        <line
          key={l.key}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
          stroke={l.kind === 'spine' ? 'var(--spine)' : 'var(--line)'}
          strokeWidth={l.kind === 'spine' ? 2.5 : 2}
        />
      ))}
    </svg>
  );
}
