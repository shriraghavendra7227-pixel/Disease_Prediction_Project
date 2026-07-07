import React, { useMemo } from 'react';
import createPlotlyComponent from 'react-plotly.js/factory';
import Plotly from 'plotly.js-dist-min';
import { motion } from 'framer-motion';

const Plot = createPlotlyComponent(Plotly);

/**
 * Linearly interpolates between two hex colors.
 * t should be in [0, 1].
 */
function interpolateColor(hexA, hexB, t) {
  const parse = (h) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const [ar, ag, ab] = parse(hexA);
  const [br, bg, bb] = parse(hexB);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const b = Math.round(ab + (bb - ab) * t);
  return `rgb(${r},${g},${b})`;
}

const COLOR_LOW = '#38BDF8';   // accent (sky-400)
const COLOR_HIGH = '#2563EB';  // primary (blue-600)
const TOP_N = 10;

const FeatureImportance = ({ data }) => {
  const isDark = document.documentElement.classList.contains('dark');

  const rawFeatures = data?.feature_importances ?? [];

  // Sort descending and take top N
  const features = useMemo(() => {
    return [...rawFeatures]
      .sort((a, b) => (b.importance ?? 0) - (a.importance ?? 0))
      .slice(0, TOP_N);
  }, [rawFeatures]);

  // For horizontal bar chart, Plotly renders from bottom to top,
  // so reverse to show most important at top
  const sorted = useMemo(() => [...features].reverse(), [features]);

  const maxVal = useMemo(
    () => Math.max(...sorted.map((f) => f.importance ?? 0), 1),
    [sorted]
  );

  const barColors = useMemo(
    () => sorted.map((f) => interpolateColor(COLOR_LOW, COLOR_HIGH, (f.importance ?? 0) / maxVal)),
    [sorted, maxVal]
  );

  const traces = useMemo(() => [
    {
      x: sorted.map((f) => +(f.importance ?? 0).toFixed(4)),
      y: sorted.map((f) => f.label),
      type: 'bar',
      orientation: 'h',
      marker: {
        color: barColors,
        line: { color: 'transparent', width: 0 },
      },
      hovertemplate: '<b>%{y}</b><br>Importance: %{x:.2f}%<extra></extra>',
      text: sorted.map((f) => `${(f.importance ?? 0).toFixed(1)}%`),
      textposition: 'outside',
      textfont: {
        color: isDark ? '#D1D5DB' : '#374151',
        size: 10,
      },
      cliponaxis: false,
    },
  ], [sorted, barColors, isDark]);

  const maxImportance = useMemo(
    () => Math.max(...sorted.map((f) => f.importance ?? 0), 1),
    [sorted]
  );

  const layout = useMemo(() => ({
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    margin: { t: 10, b: 50, l: 140, r: 55 },
    xaxis: {
      title: {
        text: 'Importance (%)',
        font: { size: 12, color: isDark ? '#9CA3AF' : '#6B7280' },
      },
      range: [0, maxImportance * 1.18],
      tickfont: { color: isDark ? '#9CA3AF' : '#6B7280', size: 10 },
      gridcolor: isDark ? 'rgba(75,85,99,0.4)' : 'rgba(209,213,219,0.5)',
      zerolinecolor: isDark ? 'rgba(75,85,99,0.6)' : 'rgba(209,213,219,0.8)',
      showgrid: true,
    },
    yaxis: {
      tickfont: { color: isDark ? '#D1D5DB' : '#374151', size: 11 },
      gridcolor: 'transparent',
      zerolinecolor: 'transparent',
      showgrid: false,
      automargin: true,
    },
    hovermode: 'y unified',
    autosize: true,
  }), [isDark, maxImportance]);

  const hasData = rawFeatures.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-5 flex flex-col h-full"
    >
      {/* Card Header */}
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
            Feature Importance
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Top {Math.min(TOP_N, rawFeatures.length)} predictive features ranked by importance
          </p>
        </div>
        {/* Color legend */}
        <div className="flex items-center gap-1.5 mt-0.5">
          <div
            className="h-2.5 w-20 rounded-full"
            style={{
              background: `linear-gradient(to right, ${COLOR_LOW}, ${COLOR_HIGH})`,
            }}
          />
          <span className="text-[10px] text-gray-400 dark:text-gray-500">Low → High</span>
        </div>
      </div>

      {/* Chart Body */}
      {hasData ? (
        <div className="flex-1 min-h-0">
          <Plot
            data={traces}
            layout={layout}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: '100%', height: '100%', minHeight: 320 }}
            useResizeHandler
          />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
          No feature importance data available
        </div>
      )}
    </motion.div>
  );
};

export default FeatureImportance;
