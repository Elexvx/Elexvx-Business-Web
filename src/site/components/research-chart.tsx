'use client';

import { useState } from 'react';
import { RESEARCH_CHARTS, type ChartMarker, type ChartPanel, type ChartSeries } from '../../data/research-charts';
import { useI18n } from '../providers/i18n-context';

const formatValue = (value: number, format: ChartPanel['valueFormat'] = 'fixed2'): string => {
  switch (format) {
    case 'fixed3':
      return value.toFixed(3);
    case 'fixed4':
      return value.toFixed(4);
    case 'percent1':
      return `${(value * 100).toFixed(1)}%`;
    case 'speedup':
      return `${value.toFixed(2)}×`;
    case 'int':
      return `${Math.round(value)}`;
    case 'fixed2':
    default:
      return value.toFixed(2);
  }
};

const formatAxisTick = (value: number, format: ChartPanel['valueFormat'] = 'fixed2'): string => {
  if (format === 'percent1') return `${Math.round(value * 100)}%`;
  if (format === 'speedup') return `${value.toFixed(1)}×`;
  if (Math.abs(value) >= 100) return `${Math.round(value)}`;
  if (Math.abs(value) < 0.01 && value !== 0) return value.toFixed(3);
  if (Number.isInteger(value)) return `${value}`;
  return value.toFixed(value < 1 ? 2 : 1).replace(/\.0+$/, '');
};

const renderMarker = (x: number, y: number, color: string, marker: ChartMarker = 'circle', emphasized = false) => {
  const r = emphasized ? 4.4 : 3.5;
  switch (marker) {
    case 'square':
      return (
        <rect
          x={x - r}
          y={y - r}
          width={r * 2}
          height={r * 2}
          rx={1}
          fill={color}
          stroke="var(--color-canvas)"
          strokeWidth={1.2}
        />
      );
    case 'diamond':
      return (
        <polygon
          points={`${x},${y - r - 0.8} ${x + r + 0.8},${y} ${x},${y + r + 0.8} ${x - r - 0.8},${y}`}
          fill={color}
          stroke="var(--color-canvas)"
          strokeWidth={1.2}
        />
      );
    case 'triangle':
      return (
        <polygon
          points={`${x},${y - r - 0.8} ${x + r + 0.7},${y + r} ${x - r - 0.7},${y + r}`}
          fill={color}
          stroke="var(--color-canvas)"
          strokeWidth={1.2}
        />
      );
    case 'circle':
    default:
      return <circle cx={x} cy={y} r={r} fill={color} stroke="var(--color-canvas)" strokeWidth={1.4} />;
  }
};

const computeBounds = (panel: ChartPanel) => {
  const nums = panel.series.flatMap((s) => s.values.filter((v): v is number => v !== null));
  const rawMin = panel.yMin ?? Math.min(0, ...nums);
  const rawMax = panel.yMax ?? Math.max(...nums) * 1.1;
  const span = rawMax - rawMin || 1;
  const ticks =
    panel.yTicks ?? Array.from({ length: 5 }, (_, idx) => Number((rawMin + (span * idx) / 4).toPrecision(4)));
  return { yMin: rawMin, span, ticks };
};

const ChartPanelView = ({ panel, isEn }: { panel: ChartPanel; isEn: boolean }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Record<string, boolean>>({});

  const width = 460;
  const height = 276;
  const padLeft = 52;
  const padRight = 18;
  const padTop = 22;
  const padBottom = 46;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const categories = isEn && panel.categoriesEn ? panel.categoriesEn : panel.categories;
  const visibleSeries = panel.series.filter((s) => !hiddenIds[s.id]);
  const { yMin, span, ticks } = computeBounds(panel);

  const yToPx = (v: number) => padTop + plotH - ((v - yMin) / span) * plotH;
  const nCat = categories.length;

  const xCenter = (idx: number) => {
    if (panel.kind === 'line') {
      return nCat <= 1 ? padLeft + plotW / 2 : padLeft + (plotW * idx) / (nCat - 1);
    }
    return padLeft + (plotW * (idx + 0.5)) / nCat;
  };

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      // Prevent hiding all series
      if (panel.series.every((s) => next[s.id])) return prev;
      return next;
    });
  };

  const title = isEn ? panel.titleEn : panel.titleZh;
  const xLabel = isEn ? panel.xLabelEn : panel.xLabelZh;
  const yLabel = isEn ? panel.yLabelEn : panel.yLabelZh;

  const renderBars = () => {
    const groupW = (plotW / nCat) * 0.72;
    const nSer = Math.max(1, visibleSeries.length);
    const barGap = nSer > 1 ? 4 : 0;
    const barW = Math.min(34, (groupW - barGap * (nSer - 1)) / nSer);
    const totalW = barW * nSer + barGap * (nSer - 1);

    return categories.map((_, cIdx) => {
      const cx = xCenter(cIdx);
      const startX = cx - totalW / 2;
      return (
        <g key={`bar-group-${cIdx}`}>
          {visibleSeries.map((s: ChartSeries, sIdx: number) => {
            const val = s.values[cIdx];
            if (val === null || val === undefined) return null;
            const bx = startX + sIdx * (barW + barGap);
            const by = yToPx(val);
            const bh = Math.max(1.5, yToPx(Math.max(yMin, 0)) - by);
            const isHighlightedCat = visibleSeries.length === 1 && panel.highlightCategoryIndex === cIdx;
            const fill = isHighlightedCat ? '#ef4444' : s.color;
            const isHovered = hoveredIdx === cIdx;
            return (
              <g key={`${s.id}-${cIdx}`}>
                <rect
                  x={bx}
                  y={by}
                  width={barW}
                  height={bh}
                  rx={3}
                  fill={fill}
                  fillOpacity={hoveredIdx === null || isHovered ? 0.9 : 0.45}
                />
                {panel.showValues && (
                  <text
                    x={bx + barW / 2}
                    y={Math.max(padTop + 10, by - 5)}
                    textAnchor="middle"
                    className="research-chart-val-label"
                  >
                    {formatValue(val, panel.valueFormat)}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      );
    });
  };

  const renderLines = () =>
    visibleSeries.map((s) => {
      const segments: Array<Array<{ x: number; y: number; val: number; idx: number }>> = [];
      let current: Array<{ x: number; y: number; val: number; idx: number }> = [];
      s.values.forEach((val, idx) => {
        if (val === null || val === undefined) {
          if (current.length) {
            segments.push(current);
            current = [];
          }
        } else {
          current.push({ x: xCenter(idx), y: yToPx(val), val, idx });
        }
      });
      if (current.length) segments.push(current);

      return (
        <g key={`line-${s.id}`}>
          {segments.map((seg, segIdx) => (
            <polyline
              key={`${s.id}-seg-${segIdx}`}
              fill="none"
              stroke={s.color}
              strokeWidth={s.highlight ? 2.6 : 1.8}
              strokeDasharray={s.dashed ? '5 4' : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
              points={seg.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ')}
            />
          ))}
          {segments.flat().map((pt) => (
            <g key={`${s.id}-pt-${pt.idx}`}>
              {renderMarker(pt.x, pt.y, s.color, s.marker, Boolean(s.highlight || hoveredIdx === pt.idx))}
            </g>
          ))}
        </g>
      );
    });

  return (
    <div className="research-chart-panel">
      <div className="research-chart-panel-title">{title}</div>
      <div className="research-chart-svg-wrap" onMouseLeave={() => setHoveredIdx(null)}>
        <svg viewBox={`0 0 ${width} ${height}`} className="research-chart-svg" role="img" aria-label={title}>
          {/* Horizontal gridlines & Y ticks */}
          {ticks.map((tick) => {
            const y = yToPx(tick);
            if (y < padTop - 4 || y > padTop + plotH + 4) return null;
            return (
              <g key={`tick-${tick}`}>
                <line x1={padLeft} y1={y} x2={width - padRight} y2={y} className="research-chart-grid" />
                <text x={padLeft - 8} y={y + 3.5} textAnchor="end" className="research-chart-tick">
                  {formatAxisTick(tick, panel.valueFormat)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + plotH} className="research-chart-axis" />
          <line
            x1={padLeft}
            y1={padTop + plotH}
            x2={width - padRight}
            y2={padTop + plotH}
            className="research-chart-axis"
          />

          {/* Y axis title */}
          <text
            x={13}
            y={padTop + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 13 ${padTop + plotH / 2})`}
            className="research-chart-axis-label"
          >
            {yLabel}
          </text>

          {/* X ticks & title */}
          {categories.map((cat, idx) => (
            <text
              key={`x-${cat}-${idx}`}
              x={xCenter(idx)}
              y={padTop + plotH + 17}
              textAnchor="middle"
              className="research-chart-tick"
            >
              {cat}
            </text>
          ))}
          {xLabel && (
            <text x={padLeft + plotW / 2} y={height - 6} textAnchor="middle" className="research-chart-axis-label">
              {xLabel}
            </text>
          )}

          {/* Hover vertical guide */}
          {hoveredIdx !== null && (
            <line
              x1={xCenter(hoveredIdx)}
              y1={padTop}
              x2={xCenter(hoveredIdx)}
              y2={padTop + plotH}
              className="research-chart-guide"
            />
          )}

          {/* Data series */}
          {panel.kind === 'line' ? renderLines() : renderBars()}

          {/* Invisible interactive hit zones */}
          {categories.map((cat, idx) => {
            const sliceW = plotW / nCat;
            const hx = panel.kind === 'line' ? Math.max(padLeft, xCenter(idx) - sliceW / 2) : padLeft + sliceW * idx;
            const hw = panel.kind === 'line' ? Math.min(sliceW, width - padRight - hx) : sliceW;
            return (
              <rect
                key={`hit-${cat}-${idx}`}
                x={hx}
                y={padTop}
                width={Math.max(12, hw)}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(idx)}
              />
            );
          })}
        </svg>

        {/* Interactive tooltip */}
        {hoveredIdx !== null && (
          <div
            className="research-chart-tooltip"
            style={{
              left: `${Math.min(72, Math.max(8, (xCenter(hoveredIdx) / width) * 100))}%`,
            }}
          >
            <div className="research-chart-tooltip-head">{categories[hoveredIdx]}</div>
            {visibleSeries.map((s) => {
              const val = s.values[hoveredIdx];
              if (val === null || val === undefined) return null;
              return (
                <div key={`tip-${s.id}`} className="research-chart-tooltip-row">
                  <span className="research-chart-swatch" style={{ background: s.color }} />
                  <span className="research-chart-tooltip-name">{isEn ? s.labelEn : s.labelZh}</span>
                  <strong>{formatValue(val, panel.valueFormat)}</strong>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive legend */}
      {panel.series.length > 1 && (
        <div className="research-chart-legend" role="group" aria-label={isEn ? 'Chart legend' : '图例'}>
          {panel.series.map((s) => {
            const isHidden = Boolean(hiddenIds[s.id]);
            return (
              <button
                key={`leg-${s.id}`}
                type="button"
                className={`research-chart-legend-item${isHidden ? ' is-muted' : ''}`}
                onClick={() => toggleSeries(s.id)}
                aria-pressed={!isHidden}
              >
                <span className="research-chart-swatch" style={{ background: s.color }} />
                <span>{isEn ? s.labelEn : s.labelZh}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ResearchChart = ({ id }: { id: string }) => {
  const { locale } = useI18n();
  const spec = RESEARCH_CHARTS[id];
  if (!spec) return null;
  const isEn = locale === 'en';

  return (
    <figure className="research-chart-figure" data-chart-id={id}>
      <div className="research-chart-grid-2">
        <ChartPanelView panel={spec.panels[0]} isEn={isEn} />
        <ChartPanelView panel={spec.panels[1]} isEn={isEn} />
      </div>
    </figure>
  );
};
