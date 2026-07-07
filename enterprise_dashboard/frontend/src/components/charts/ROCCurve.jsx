import React, { useMemo } from 'react';
import createPlotlyComponent from 'react-plotly.js/factory';
import Plotly from 'plotly.js-dist-min';
import { motion } from 'framer-motion';

const Plot = createPlotlyComponent(Plotly);

const MODEL_COLORS = ['#2563EB', '#38BDF8', '#16A34A', '#7C3AED'];

const ROCCurve = ({ data }) => {
  const isDark = document.documentElement.classList.contains('dark');

  const rocData = data?.roc_data ?? {};

  const traces = useMemo(() => {
    const modelTraces = Object.entries(rocData).map(([modelName, values], idx) => ({
      x: values.fpr,
      y: values.tpr,
      mode: 'lines',
      type: 'scatter',
      name: `${modelName} (AUC = ${(values.auc ?? 0).toFixed(3)})`,
      line: {
        color: MODEL_COLORS[idx % MODEL_COLORS.length],
        width: 2.5,
        shape: 'spline',
        smoothing: 0.3,
      },
      hovertemplate:
        `<b>${modelName}</b><br>` +
        'FPR: %{x:.3f}<br>' +
        'TPR: %{y:.3f}<br>' +
        `AUC: ${(values.auc ?? 0).toFixed(3)}<extra></extra>`,
    }));

    // Random classifier diagonal
    const diagonal = {
      x: [0, 1],
      y: [0, 1],
      mode: 'lines',
      type: 'scatter',
      name: 'Random Classifier',
      line: {
        color: isDark ? 'rgba(156,163,175,0.6)' : 'rgba(107,114,128,0.5)',
        width: 1.5,
        dash: 'dash',
      },
      hoverinfo: 'skip',
      showlegend: true,
    };

    return [...modelTraces, diagonal];
  }, [rocData, isDark]);

  const layout = useMemo(() => ({
    title: {
      text: '',
      font: { size: 0 },
    },
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    margin: { t: 10, b: 55, l: 60, r: 20 },
    xaxis: {
      title: {
        text: 'False Positive Rate',
        font: {
          size: 12,
          color: isDark ? '#9CA3AF' : '#6B7280',
        },
      },
      range: [0, 1],
      tickfont: { color: isDark ? '#9CA3AF' : '#6B7280', size: 11 },
      gridcolor: isDark ? 'rgba(75,85,99,0.4)' : 'rgba(209,213,219,0.5)',
      zerolinecolor: isDark ? 'rgba(75,85,99,0.6)' : 'rgba(209,213,219,0.8)',
      showgrid: true,
    },
    yaxis: {
      title: {
        text: 'True Positive Rate',
        font: {
          size: 12,
          color: isDark ? '#9CA3AF' : '#6B7280',
        },
      },
      range: [0, 1],
      tickfont: { color: isDark ? '#9CA3AF' : '#6B7280', size: 11 },
      gridcolor: isDark ? 'rgba(75,85,99,0.4)' : 'rgba(209,213,219,0.5)',
      zerolinecolor: isDark ? 'rgba(75,85,99,0.6)' : 'rgba(209,213,219,0.8)',
      showgrid: true,
    },
    legend: {
      orientation: 'h',
      x: 0.5,
      xanchor: 'center',
      y: -0.2,
      font: {
        size: 11,
        color: isDark ? '#D1D5DB' : '#374151',
      },
      bgcolor: 'transparent',
    },
    hovermode: 'closest',
    autosize: true,
  }), [isDark]);

  const hasData = Object.keys(rocData).length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-5 flex flex-col h-full"
    >
      {/* Card Header */}
      <div className="mb-3">
        <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
          ROC Curves
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Receiver Operating Characteristic — model discrimination performance
        </p>
      </div>

      {/* Chart Body */}
      {hasData ? (
        <div className="flex-1 min-h-0">
          <Plot
            data={traces}
            layout={layout}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: '100%', height: '100%', minHeight: 300 }}
            useResizeHandler
          />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
          No ROC data available
        </div>
      )}
    </motion.div>
  );
};

export default ROCCurve;
