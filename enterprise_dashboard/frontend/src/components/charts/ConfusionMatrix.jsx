import React, { useMemo } from 'react';
import createPlotlyComponent from 'react-plotly.js/factory';
import Plotly from 'plotly.js-dist-min';
import { motion } from 'framer-motion';

const Plot = createPlotlyComponent(Plotly);

/**
 * ConfusionMatrix
 *
 * Props:
 *   data.confusion_matrix = { TP, FP, FN, TN }
 *
 * Layout:
 *   Rows    → Actual    (No Disease, Disease)
 *   Columns → Predicted (No Disease, Disease)
 *
 *   z = [
 *     [TN, FP],   // Actual: No Disease
 *     [FN, TP],   // Actual: Disease
 *   ]
 */

const ConfusionMatrix = ({ data }) => {
  const isDark = document.documentElement.classList.contains('dark');

  const cm = data?.confusion_matrix ?? {};
  const TP = cm.TP ?? 0;
  const FP = cm.FP ?? 0;
  const FN = cm.FN ?? 0;
  const TN = cm.TN ?? 0;

  const total = TP + FP + FN + TN;

  // Derived metrics
  const accuracy = total > 0 ? ((TP + TN) / total) : 0;
  const precision = (TP + FP) > 0 ? TP / (TP + FP) : 0;
  const recall    = (TP + FN) > 0 ? TP / (TP + FN) : 0;
  const specificity = (TN + FP) > 0 ? TN / (TN + FP) : 0;
  const f1 = (precision + recall) > 0 ? 2 * (precision * recall) / (precision + recall) : 0;

  // z matrix: rows = actual, cols = predicted
  const zMatrix = useMemo(() => [
    [TN, FP],
    [FN, TP],
  ], [TN, FP, FN, TP]);

  const xLabels = ['No Disease', 'Disease'];
  const yLabels = ['No Disease', 'Disease']; // bottom-to-top in Plotly heatmap

  // Cell annotations
  const annotations = useMemo(() => {
    const ann = [];
    const cellMeta = [
      { row: 0, col: 0, label: 'TN', value: TN, correct: true },
      { row: 0, col: 1, label: 'FP', value: FP, correct: false },
      { row: 1, col: 0, label: 'FN', value: FN, correct: false },
      { row: 1, col: 1, label: 'TP', value: TP, correct: true },
    ];

    cellMeta.forEach(({ row, col, label, value, correct }) => {
      const pct = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
      // Large count
      ann.push({
        x: xLabels[col],
        y: yLabels[row],
        text: `<b>${value.toLocaleString()}</b>`,
        showarrow: false,
        font: {
          size: 20,
          color: col === row ? '#FFFFFF' : (isDark ? '#E5E7EB' : '#1F2937'),
          family: 'Inter, system-ui, sans-serif',
        },
        xref: 'x',
        yref: 'y',
        yshift: 8,
      });
      // Label (TP/FP/FN/TN)
      ann.push({
        x: xLabels[col],
        y: yLabels[row],
        text: `<span style="font-size:11px">${label} · ${pct}%</span>`,
        showarrow: false,
        font: {
          size: 11,
          color: col === row ? 'rgba(255,255,255,0.85)' : (isDark ? '#9CA3AF' : '#6B7280'),
        },
        xref: 'x',
        yref: 'y',
        yshift: -12,
      });
    });

    return ann;
  }, [TN, FP, FN, TP, total, isDark]);

  const traces = useMemo(() => [
    {
      z: zMatrix,
      x: xLabels,
      y: yLabels,
      type: 'heatmap',
      colorscale: [
        [0, isDark ? '#1E3A5F' : '#DBEAFE'],
        [1, '#2563EB'],
      ],
      showscale: true,
      colorbar: {
        thickness: 12,
        len: 0.75,
        tickfont: { color: isDark ? '#9CA3AF' : '#6B7280', size: 10 },
        outlinewidth: 0,
        bgcolor: 'transparent',
        x: 1.02,
      },
      hovertemplate:
        'Predicted: <b>%{x}</b><br>' +
        'Actual: <b>%{y}</b><br>' +
        'Count: <b>%{z:,}</b><extra></extra>',
      xgap: 4,
      ygap: 4,
    },
  ], [zMatrix, isDark]);

  const layout = useMemo(() => ({
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    margin: { t: 10, b: 65, l: 90, r: 60 },
    xaxis: {
      title: {
        text: 'Predicted',
        font: { size: 12, color: isDark ? '#9CA3AF' : '#6B7280' },
        standoff: 8,
      },
      tickfont: { color: isDark ? '#D1D5DB' : '#374151', size: 12 },
      side: 'bottom',
      fixedrange: true,
    },
    yaxis: {
      title: {
        text: 'Actual',
        font: { size: 12, color: isDark ? '#9CA3AF' : '#6B7280' },
        standoff: 8,
      },
      tickfont: { color: isDark ? '#D1D5DB' : '#374151', size: 12 },
      fixedrange: true,
      autorange: true,
    },
    annotations,
    autosize: true,
  }), [isDark, annotations]);

  const hasData = total > 0;

  const metricItems = [
    { label: 'Accuracy',    value: accuracy,    fmt: (v) => `${(v * 100).toFixed(1)}%` },
    { label: 'Precision',   value: precision,   fmt: (v) => `${(v * 100).toFixed(1)}%` },
    { label: 'Recall',      value: recall,      fmt: (v) => `${(v * 100).toFixed(1)}%` },
    { label: 'Specificity', value: specificity, fmt: (v) => `${(v * 100).toFixed(1)}%` },
    { label: 'F1 Score',    value: f1,          fmt: (v) => v.toFixed(3) },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-5 flex flex-col h-full"
    >
      {/* Card Header */}
      <div className="mb-3">
        <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
          Confusion Matrix
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Prediction outcomes — True/False Positives &amp; Negatives
        </p>
      </div>

      {/* Chart Body */}
      {hasData ? (
        <>
          <div className="flex-1 min-h-0">
            <Plot
              data={traces}
              layout={layout}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%', minHeight: 280 }}
              useResizeHandler
            />
          </div>

          {/* Derived Metrics Row */}
          <div className="mt-3 grid grid-cols-5 gap-1.5">
            {metricItems.map(({ label, value, fmt }) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.35 }}
                className="flex flex-col items-center bg-gray-50 dark:bg-gray-700/50 rounded-xl py-2 px-1"
              >
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400 leading-tight">
                  {fmt(value)}
                </span>
                <span className="text-[9px] text-gray-500 dark:text-gray-400 text-center mt-0.5 leading-tight">
                  {label}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Raw counts footer */}
          <div className="mt-2 flex items-center justify-center gap-4 text-[10px] text-gray-400 dark:text-gray-500">
            {[
              { key: 'TP', val: TP, color: '#2563EB' },
              { key: 'FP', val: FP, color: '#F59E0B' },
              { key: 'FN', val: FN, color: '#DC2626' },
              { key: 'TN', val: TN, color: '#16A34A' },
            ].map(({ key, val, color }) => (
              <span key={key} className="flex items-center gap-1">
                <span
                  className="inline-block w-2 h-2 rounded-sm"
                  style={{ backgroundColor: color }}
                />
                {key}: <span className="font-semibold text-gray-600 dark:text-gray-300">{val.toLocaleString()}</span>
              </span>
            ))}
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
          No confusion matrix data available
        </div>
      )}
    </motion.div>
  );
};

export default ConfusionMatrix;
