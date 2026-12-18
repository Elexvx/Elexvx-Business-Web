'use client';

import { useState } from 'react';
import {
  RESEARCH_CHARTS,
  type ChartMarker,
  type ChartPanel,
  type ChartSeries,
  type ScatterPoint,
} from '../../data/research-charts';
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

const starPoints = (cx: number, cy: number, outerR: number, innerR: number): string => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
};

const renderMarker = (x: number, y: number, color: string, marker: ChartMarker = 'circle', emphasized = false) => {
  const r = emphasized ? 4.4 : 3.5;
  switch (marker) {
    case 'star':
      return (
        <polygon
          points={starPoints(x, y, emphasized ? 6.8 : 5.6, emphasized ? 3.1 : 2.5)}
          fill={color}
          stroke="var(--color-canvas)"
          strokeWidth={1.1}
        />
      );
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
  const nums =
    panel.kind === 'scatter'
      ? (panel.scatterPoints ?? []).map((p) => p.y)
      : panel.series.flatMap((s) => s.values.filter((v): v is number => v !== null));
  const rawMin = panel.yMin ?? Math.min(0, ...nums);
  const rawMax = panel.yMax ?? Math.max(...nums) * 1.1;
  const span = rawMax - rawMin || 1;
  const ticks =
    panel.yTicks ?? Array.from({ length: 5 }, (_, idx) => Number((rawMin + (span * idx) / 4).toPrecision(4)));
  return { yMin: rawMin, span, ticks };
};

const JseControlLoopDiagram = ({ isEn }: { isEn: boolean }) => {
  const title = isEn
    ? 'JSE Bilinear-Gated Latent Reasoning & Dual-Criterion Halting Architecture'
    : 'JSE 双线性门控潜空间推理与双判据停机控制结构';

  return (
    <figure
      className="research-chart-figure research-chart-arch"
      data-chart-id="jacobian-spectral-entropy-reasoning/figure1"
    >
      <div className="research-chart-panel-title">{title}</div>
      <div className="research-chart-svg-wrap">
        <svg viewBox="0 0 1040 420" className="research-chart-svg" role="img" aria-label={title}>
          <defs>
            <marker
              id="jse-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--color-ink-muted)" />
            </marker>
          </defs>

          {/* Top 4 stage cards */}
          <g className="research-arch-node">
            <rect x="14" y="20" width="218" height="196" rx="10" className="research-arch-box" />
            <text x="123" y="48" textAnchor="middle" className="research-arch-heading">
              {isEn ? 'Operator Memory & Init' : '上下文算子记忆与初态'}
            </text>
            <line x1="34" y1="62" x2="212" y2="62" className="research-arch-sep" />
            <text x="123" y="88" textAnchor="middle" className="research-arch-text">
              {isEn ? 'Non-commuting ops (o₁, …, o_k)' : '非交换逻辑算子序列 (o₁, …, o_k)'}
            </text>
            <text x="123" y="108" textAnchor="middle" className="research-arch-mono">
              M = [m₁, …, m_Kmax] ∈ ℝ^(d×K)
            </text>
            <text x="123" y="136" textAnchor="middle" className="research-arch-text">
              {isEn ? 'Step query c_t & latent state' : '步感知算子表征 c_t 与潜流形状态'}
            </text>
            <text x="123" y="156" textAnchor="middle" className="research-arch-mono-strong">
              z^(0) ← s₀, z^(t-1) ∈ ℝ^d
            </text>
            <text x="123" y="192" textAnchor="middle" className="research-arch-muted">
              d = 32 · T_train = 8 · T_max = 14
            </text>
          </g>

          <line x1="232" y1="118" x2="262" y2="118" className="research-arch-edge" markerEnd="url(#jse-arrow)" />

          <g className="research-arch-node">
            <rect x="266" y="20" width="234" height="196" rx="10" className="research-arch-box" />
            <text x="383" y="48" textAnchor="middle" className="research-arch-heading">
              {isEn ? 'Bilinear-Gated Evolution F_θ' : '双线性门控潜空间演化 F_θ'}
            </text>
            <line x1="286" y1="62" x2="480" y2="62" className="research-arch-sep" />
            <text x="383" y="84" textAnchor="middle" className="research-arch-muted">
              {isEn ? 'Bilinear State–Operator Coupling' : '双线性状态—算子耦合分支'}
            </text>
            <text x="383" y="104" textAnchor="middle" className="research-arch-mono">
              z̃^(t) = tanh(W₂ tanh((W_z z)⊙(W_c c_t) + b₁))
            </text>
            <text x="383" y="136" textAnchor="middle" className="research-arch-muted">
              {isEn ? 'Adaptive Gated Manifold Update' : '自适应门控流形更新'}
            </text>
            <text x="383" y="156" textAnchor="middle" className="research-arch-mono">
              g_t = σ(W_gz z^(t-1) + W_gc c_t + b_g)
            </text>
            <text x="383" y="182" textAnchor="middle" className="research-arch-mono-strong">
              z^(t) = (1 − g_t) ⊙ z^(t-1) + g_t ⊙ z̃^(t)
            </text>
          </g>

          <line x1="500" y1="118" x2="530" y2="118" className="research-arch-edge" markerEnd="url(#jse-arrow)" />

          <g className="research-arch-node">
            <rect x="534" y="20" width="234" height="196" rx="10" className="research-arch-box" />
            <text x="651" y="48" textAnchor="middle" className="research-arch-heading">
              {isEn ? 'Local Jacobian Spectral Probe' : '局部雅可比切空间谱观测'}
            </text>
            <line x1="554" y1="62" x2="748" y2="62" className="research-arch-sep" />
            <text x="651" y="84" textAnchor="middle" className="research-arch-sub">
              {isEn ? 'JSE-Exact (Full SVD, O(d³))' : 'JSE-Exact（精确全维 SVD, O(d³)）'}
            </text>
            <text x="651" y="102" textAnchor="middle" className="research-arch-mono">
              J_t = ∂z^(t)/∂z^(t-1) = U_t Σ_t V_tᵀ
            </text>
            <text x="651" y="118" textAnchor="middle" className="research-arch-mono">
              H_spec(J_t) = −(1/ln d) Σ q_i ln q_i
            </text>
            <line x1="554" y1="132" x2="748" y2="132" className="research-arch-sep" />
            <text x="651" y="150" textAnchor="middle" className="research-arch-sub">
              {isEn ? 'JSE-Lite (r=10 Subspace, O(rd²))' : 'JSE-Lite（r=10 正交子空间投影）'}
            </text>
            <text x="651" y="168" textAnchor="middle" className="research-arch-mono">
              Y_t = J_t Q_r ∈ ℝ^(d×r) → Thin SVD
            </text>
            <text x="651" y="194" textAnchor="middle" className="research-arch-accent">
              {isEn ? '5.32× measured inference speedup' : '实测单样本推理加速 5.32×'}
            </text>
          </g>

          <line x1="768" y1="118" x2="798" y2="118" className="research-arch-edge" markerEnd="url(#jse-arrow)" />

          <g className="research-arch-node">
            <rect
              x="802"
              y="20"
              width="224"
              height="196"
              rx="10"
              className="research-arch-box research-arch-box-accent"
            />
            <text x="914" y="48" textAnchor="middle" className="research-arch-heading">
              {isEn ? 'Dual-Criterion Halting & Rollback' : '双判据停机与发散回退控制'}
            </text>
            <line x1="822" y1="62" x2="1006" y2="62" className="research-arch-sep" />
            <text x="914" y="84" textAnchor="middle" className="research-arch-sub">
              {isEn ? 'Criterion A: Isotropic Transition' : '判据 A：等向相变灵敏早停'}
            </text>
            <text x="914" y="102" textAnchor="middle" className="research-arch-mono">
              Ψ_JSE(t) = [1−H_spec]·σ₁·Δz_rel &lt; τ_eq
            </text>
            <line x1="822" y1="118" x2="1006" y2="118" className="research-arch-sep" />
            <text x="914" y="138" textAnchor="middle" className="research-arch-sub">
              {isEn ? 'Criterion B: Lyapunov Rollback' : '判据 B：李雅普诺夫半径发散回退'}
            </text>
            <text x="914" y="156" textAnchor="middle" className="research-arch-mono">
              σ₁(J_t) &gt; η_div · σ₁(J_{'{t-1}'}) → t* = t−1
            </text>
            <text x="914" y="192" textAnchor="middle" className="research-arch-muted">
              {isEn ? 'A → halt at t* = t · B → rollback t−1' : '满足 A 输出 t*=t · 满足 B 回退 t*=t−1'}
            </text>
          </g>

          {/* Dashed feedback loop */}
          <path
            d="M 858 216 L 858 264 L 383 264 L 383 222"
            fill="none"
            className="research-arch-edge-dashed"
            markerEnd="url(#jse-arrow)"
          />
          <rect x="488" y="250" width="268" height="28" rx="6" className="research-arch-pill" />
          <text x="622" y="268" textAnchor="middle" className="research-arch-muted">
            {isEn ? 'Not halted & t < T_max: continue (t → t+1)' : '未触发停机且 t < T_max：继续迭代 (t → t+1)'}
          </text>

          {/* Halt output arrow */}
          <line x1="946" y1="216" x2="946" y2="322" className="research-arch-edge" markerEnd="url(#jse-arrow)" />
          <rect x="884" y="250" width="124" height="28" rx="6" className="research-arch-pill" />
          <text x="946" y="268" textAnchor="middle" className="research-arch-sub">
            {isEn ? 'Halt at t*' : '触发停机判据 t*'}
          </text>

          {/* Bottom-left physics summary box */}
          <rect x="14" y="326" width="676" height="80" rx="10" className="research-arch-box-soft" />
          <text x="32" y="350" className="research-arch-sub">
            {isEn
              ? 'Intrinsic Spectral-Entropy Phase Transition (No External PRM)'
              : '潜流形谱熵相变物理规律（无需外部 PRM）'}
          </text>
          <text x="32" y="372" className="research-arch-text">
            {isEn
              ? '• Active reasoning (1 ≤ t ≤ k): singular energy concentrates on dominant modes (σ₁ ≫ σ_d), H_spec stays in 0.5289–0.6531.'
              : '• 活跃演绎阶段 (1 ≤ t ≤ k)：奇异能量集中于主导方向 (σ₁ ≫ σ_d)，归一化谱熵稳定于 0.5289–0.6531 低熵带。'}
          </text>
          <text x="32" y="392" className="research-arch-text">
            {isEn
              ? '• Completion (t = k + 1): gate g_t → 0, Weyl bound yields |σ_i − 1| = O(ε), H_spec jumps to 0.89–0.95 isotropic fixed point.'
              : '• 复合完成瞬态 (t = k + 1)：门控趋零且 Weyl 界保证 |σ_i − 1| = O(ε)，谱熵一阶跃迁至 0.89–0.95 各向同性不动点。'}
          </text>

          {/* Bottom-right linear readout head */}
          <rect x="714" y="326" width="312" height="80" rx="10" className="research-arch-box" />
          <text x="870" y="350" textAnchor="middle" className="research-arch-heading">
            {isEn ? 'Shared Linear Readout Head' : '共享线性读出头解码最终预测分布'}
          </text>
          <text x="870" y="372" textAnchor="middle" className="research-arch-mono-strong">
            p^(t*) = softmax(W_out z^(t*) + b_out)
          </text>
          <text x="870" y="394" textAnchor="middle" className="research-arch-muted">
            {isEn
              ? 'JSE-Exact: 0.9808 / 4.85 steps · JSE-Lite: 0.9775 / 1286 μs'
              : 'JSE-Exact: 0.9808 / 4.85 步 · JSE-Lite: 0.9775 / 1286 μs'}
          </text>
        </svg>
      </div>
    </figure>
  );
};

const ChartPanelView = ({ panel, isEn }: { panel: ChartPanel; isEn: boolean }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<ScatterPoint | null>(null);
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

  const xMin = panel.xMin ?? 0;
  const xMax = panel.xMax ?? 10;
  const xSpan = xMax - xMin || 1;
  const xNumToPx = (v: number) => padLeft + ((v - xMin) / xSpan) * plotW;

  const xCenter = (idx: number) => {
    if (panel.kind === 'line') {
      return nCat <= 1 ? padLeft + plotW / 2 : padLeft + (plotW * idx) / (nCat - 1);
    }
    return padLeft + (plotW * (idx + 0.5)) / nCat;
  };

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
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
            const barPath = (() => {
              const r = Math.min(4, barW / 2, bh);
              const x1 = bx + barW;
              const y1 = by + bh;
              return `M ${bx} ${y1} L ${bx} ${by + r} Q ${bx} ${by} ${bx + r} ${by} L ${x1 - r} ${by} Q ${x1} ${by} ${x1} ${by + r} L ${x1} ${y1} Z`;
            })();
            return (
              <g key={`${s.id}-${cIdx}`}>
                <path
                  d={barPath}
                  fill={fill}
                  fillOpacity={hoveredIdx === null || isHovered ? 0.92 : 0.4}
                  stroke="color-mix(in srgb, var(--color-ink) 20%, transparent)"
                  strokeWidth={0.75}
                />
                {panel.showValues && (
                  <text
                    x={bx + barW / 2}
                    y={Math.max(padTop + 10, by - 6)}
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

  const renderScatter = () => (
    <g>
      {(panel.scatterLines ?? []).map((line) => (
        <polyline
          key={`sline-${line.id}`}
          fill="none"
          stroke={line.color}
          strokeWidth={line.id === 'pareto' ? 2 : 1.4}
          strokeDasharray={line.dashed ? '5 4' : undefined}
          strokeOpacity={0.85}
          points={line.points.map(([px, py]) => `${xNumToPx(px).toFixed(1)},${yToPx(py).toFixed(1)}`).join(' ')}
        />
      ))}
      {(panel.scatterPoints ?? []).map((pt) => {
        const cx = xNumToPx(pt.x);
        const cy = yToPx(pt.y);
        const isHovered = hoveredPoint?.id === pt.id;
        return (
          <g
            key={`spt-${pt.id}`}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHoveredPoint(pt)}
            onMouseLeave={() => setHoveredPoint(null)}
          >
            <circle cx={cx} cy={cy} r={10} fill="transparent" />
            {renderMarker(cx, cy, pt.color, pt.marker, Boolean(pt.highlight || isHovered))}
            {pt.shortLabel && (
              <text
                x={cx + (pt.dx ?? 6)}
                y={cy + (pt.dy ?? -6)}
                className={pt.highlight ? 'research-chart-val-label' : 'research-chart-tick'}
                style={pt.highlight ? { fill: pt.color } : undefined}
              >
                {pt.shortLabel}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );

  const guideX = panel.verticalGuide && nCat > 1 ? padLeft + (plotW * panel.verticalGuide.atIndex) / (nCat - 1) : null;

  return (
    <div className="research-chart-panel">
      <div className="research-chart-panel-title">{title}</div>
      {/* Top-aligned editorial legend with circular dots */}
      {panel.kind === 'scatter' && (panel.scatterLines?.length ?? 0) > 0 && (
        <div className="research-chart-legend">
          {(panel.scatterLines ?? []).map((line) => (
            <span key={`sleg-${line.id}`} className="research-chart-legend-item">
              <span className="research-chart-swatch" style={{ background: line.color }} />
              <span>{isEn ? line.labelEn : line.labelZh}</span>
            </span>
          ))}
        </div>
      )}
      {panel.kind !== 'scatter' && panel.series.length > 1 && (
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
      <div
        className="research-chart-svg-wrap"
        onMouseLeave={() => {
          setHoveredIdx(null);
          setHoveredPoint(null);
        }}
      >
        <svg viewBox={`0 0 ${width} ${height}`} className="research-chart-svg" role="img" aria-label={title}>
          {/* Optional horizontal band */}
          {panel.horizontalBand && (
            <g>
              <rect
                x={padLeft}
                y={yToPx(panel.horizontalBand.yTo)}
                width={guideX ? guideX - padLeft : plotW}
                height={Math.max(2, yToPx(panel.horizontalBand.yFrom) - yToPx(panel.horizontalBand.yTo))}
                fill="#3b82f6"
                fillOpacity={0.11}
              />
              <text x={padLeft + 8} y={yToPx(panel.horizontalBand.yFrom) + 12} className="research-chart-band-label">
                {isEn ? panel.horizontalBand.labelEn : panel.horizontalBand.labelZh}
              </text>
            </g>
          )}

          {/* Optional vertical guide & right-side shaded zone */}
          {panel.verticalGuide && guideX !== null && (
            <g>
              {panel.verticalGuide.shadeRight && (
                <rect
                  x={guideX}
                  y={padTop}
                  width={Math.max(0, width - padRight - guideX)}
                  height={plotH}
                  fill="#ef4444"
                  fillOpacity={0.07}
                />
              )}
              <line
                x1={guideX}
                y1={padTop}
                x2={guideX}
                y2={padTop + plotH}
                stroke="#ef4444"
                strokeWidth={1.3}
                strokeDasharray="4 3"
                strokeOpacity={0.85}
              />
              <text x={guideX - 5} y={padTop + 12} textAnchor="end" className="research-chart-guide-label">
                {isEn ? panel.verticalGuide.labelEn : panel.verticalGuide.labelZh}
              </text>
              {panel.verticalGuide.shadeLabelZh && (
                <text
                  x={(guideX + width - padRight) / 2}
                  y={padTop + plotH - 8}
                  textAnchor="middle"
                  className="research-chart-guide-label"
                >
                  {isEn ? panel.verticalGuide.shadeLabelEn : panel.verticalGuide.shadeLabelZh}
                </text>
              )}
            </g>
          )}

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

          {/* Baseline only (minimal horizontal gridlines, no vertical axis wall) */}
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
          {panel.kind === 'scatter'
            ? (panel.xTicks ?? []).map((xt) => (
                <text
                  key={`xt-${xt}`}
                  x={xNumToPx(xt)}
                  y={padTop + plotH + 17}
                  textAnchor="middle"
                  className="research-chart-tick"
                >
                  {xt}
                </text>
              ))
            : categories.map((cat, idx) => (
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
          {panel.kind !== 'scatter' && hoveredIdx !== null && (
            <line
              x1={xCenter(hoveredIdx)}
              y1={padTop}
              x2={xCenter(hoveredIdx)}
              y2={padTop + plotH}
              className="research-chart-guide"
            />
          )}

          {/* Data series */}
          {panel.kind === 'scatter' ? renderScatter() : panel.kind === 'line' ? renderLines() : renderBars()}

          {/* Invisible interactive hit zones for line/bar */}
          {panel.kind !== 'scatter' &&
            categories.map((cat, idx) => {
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

        {/* Interactive tooltip for line/bar */}
        {panel.kind !== 'scatter' && hoveredIdx !== null && (
          <div
            className="research-chart-tooltip"
            style={
              xCenter(hoveredIdx) / width > 0.55
                ? { right: `${Math.max(2, (1 - xCenter(hoveredIdx) / width) * 100)}%` }
                : { left: `${Math.max(4, (xCenter(hoveredIdx) / width) * 100)}%` }
            }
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

        {/* Interactive tooltip for scatter */}
        {panel.kind === 'scatter' && hoveredPoint && (
          <div
            className="research-chart-tooltip"
            style={{
              left: `${Math.min(68, Math.max(8, (xNumToPx(hoveredPoint.x) / width) * 100))}%`,
            }}
          >
            <div className="research-chart-tooltip-head">{isEn ? hoveredPoint.labelEn : hoveredPoint.labelZh}</div>
            <div className="research-chart-tooltip-row">
              <span className="research-chart-tooltip-name">{isEn ? 'Mean Steps' : '平均步数'}</span>
              <strong>{hoveredPoint.x.toFixed(2)}</strong>
            </div>
            <div className="research-chart-tooltip-row">
              <span className="research-chart-tooltip-name">{isEn ? 'Accuracy' : '总体准确率'}</span>
              <strong>{hoveredPoint.y.toFixed(4)}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const ResearchChart = ({ id }: { id: string }) => {
  const { locale } = useI18n();
  const isEn = locale === 'en';

  if (id === 'jacobian-spectral-entropy-reasoning/figure1') {
    return <JseControlLoopDiagram isEn={isEn} />;
  }

  const spec = RESEARCH_CHARTS[id];
  if (!spec) return null;

  return (
    <figure className="research-chart-figure" data-chart-id={id}>
      <div className="research-chart-grid-2">
        <ChartPanelView panel={spec.panels[0]} isEn={isEn} />
        <ChartPanelView panel={spec.panels[1]} isEn={isEn} />
      </div>
    </figure>
  );
};
