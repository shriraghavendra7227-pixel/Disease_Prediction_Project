import React, { useMemo } from 'react';
import createPlotlyComponent from 'react-plotly.js/factory';
import Plotly from 'plotly.js-dist-min';
import { motion } from 'framer-motion';

const Plot = createPlotlyComponent(Plotly);

const METRIC_COLORS = ['#2563EB', '#38BDF8', '#16A34A'];
const METRICS = [
  { key: 'accuracy', label: 'Accuracy' },
  { key: 'auc', label: 'AUC' },
  { key: 'f1', label: 'F1 Score' },
];

const ModelComparison = ({ data }) => {
  const isDark = document.documentElement.classList.contains('dark');

  const modelMetrics = data?.model_metrics ?? [];

  const traces = useMemo(() => {
    return METRICS.map((metric, mIdx) => ({
      x: modelMetrics.map((m) => m.model),
      y: modelMetrics.map((m) => +(m[metric.key] ?? 0).toFixed(4)),
      name: metric.label,
      type: 'bar',
      marker: {
        color: METRIC_COLORS[mIdx],
        opacity: 0.88,
        line: {
          color: METRIC_COLORS[mIdx],
          width: 1,
        },
      },
      hovertemplate: `<b>%{x}</b><br>${metric.label}: %{y:.4f}<extra></extra>`,
    }));
  }, [modelMetrics]);

  const layout = useMemo(() => ({
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    barmode: 'group',
    margin: { t: 10, b: 80, l: 55, r: 20 },
    bargap: 0.18,
    bargroupgap: 0.08,
    xaxis: {
      tickfont: { color: isDark ? '#9CA3AF' : '#6B7280', size: 11 },
      gridcolor: isDark ? 'rgba(75,85,99,0.3)' : 'rgba(209,213,219,0.4)',
      zerolinecolor: 'transparent',
      showgrid: false,
      tickangle: -15,
    },
    yaxis: {
      range: [0.8, 1.0],
      tickformat: '.2f',
      tickfont: { color: isDark ? '#9CA3AF' : '#6B7280', size: 11 },
      gridcolor: isDark ? 'rgba(75,85,99,0.4)' : 'rgba(209,213,219,0.5)',
      zerolinecolor: 'transparent',
      showgrid: true,
      title: {
        text: 'Score',
        font: { size: 12, color: isDark ? '#9CA3AF' : '#6B7280' },
      },
    },
    legend: {
      orientation: 'h',
      x: 0.5,
      xanchor: 'center',
      y: -0.28,
      font: {
        size: 11,
        color: isDark ? '#D1D5DB' : '#374151',
      },
      bgcolor: 'transparent',
    },
    hovermode: 'closest',
    autosize: true,
  }), [isDark]);

  const hasData = modelMetrics.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: 0.05 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-5 flex flex-col h-full"
    >
      {/* Card Header */}
      <div className="mb-3">
        <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
          Model Comparison
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Side-by-side Accuracy, AUC &amp; F1 across all models
        </p>
      </div>

      {/* Chart Body */}
      {hasData ? (
        <motion.div
          className="flex-1 min-h-0"
          initial={{ scaleY: 0.85, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
          style={{ transformOrigin: 'bottom' }}
        >
          <Plot
            data={traces}
            layout={layout}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: '100%', height: '100%', minHeight: 300 }}
            useResizeHandler
          />
        </motion.div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
          No model metrics available
        </div>
      )}
    </motion.div>
  );
};

export default ModelComparison;
