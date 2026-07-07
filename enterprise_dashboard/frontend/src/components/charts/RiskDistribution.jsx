import React, { useMemo } from 'react';
import createPlotlyComponent from 'react-plotly.js/factory';
import Plotly from 'plotly.js-dist-min';
import { motion } from 'framer-motion';

const Plot = createPlotlyComponent(Plotly);

const RISK_COLORS = ['#16A34A', '#F59E0B', '#DC2626'];
const RISK_LABELS_ORDER = ['Low (0-30%)', 'Moderate (30-60%)', 'High (60%+)'];

const RiskDistribution = ({ data }) => {
  const isDark = document.documentElement.classList.contains('dark');

  const rawDist = data?.risk_distribution ?? {};

  // Build ordered arrays matching RISK_LABELS_ORDER, falling back gracefully
  const { labels, values, colors } = useMemo(() => {
    const orderedLabels = [];
    const orderedValues = [];
    const orderedColors = [];

    RISK_LABELS_ORDER.forEach((label, idx) => {
      const val = rawDist[label];
      if (val !== undefined) {
        orderedLabels.push(label);
        orderedValues.push(val);
        orderedColors.push(RISK_COLORS[idx]);
      }
    });

    // If none matched, fall back to whatever keys exist
    if (orderedLabels.length === 0) {
      Object.entries(rawDist).forEach(([k, v], idx) => {
        orderedLabels.push(k);
        orderedValues.push(v);
        orderedColors.push(RISK_COLORS[idx % RISK_COLORS.length]);
      });
    }

    return { labels: orderedLabels, values: orderedValues, colors: orderedColors };
  }, [rawDist]);

  const total = useMemo(() => values.reduce((sum, v) => sum + v, 0), [values]);

  const traces = useMemo(() => [
    {
      labels,
      values,
      type: 'pie',
      hole: 0.6,
      marker: {
        colors,
        line: {
          color: isDark ? '#1F2937' : '#FFFFFF',
          width: 3,
        },
      },
      textinfo: 'percent',
      textfont: {
        size: 12,
        color: isDark ? '#F3F4F6' : '#111827',
      },
      hovertemplate: '<b>%{label}</b><br>Count: %{value:,}<br>Share: %{percent}<extra></extra>',
      pull: [0.02, 0.02, 0.04], // slight pull on High risk slice
      sort: false,
      direction: 'clockwise',
    },
  ], [labels, values, colors, isDark]);

  const layout = useMemo(() => ({
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    margin: { t: 10, b: 10, l: 10, r: 10 },
    showlegend: true,
    legend: {
      orientation: 'h',
      x: 0.5,
      xanchor: 'center',
      y: -0.12,
      font: {
        size: 11,
        color: isDark ? '#D1D5DB' : '#374151',
      },
      bgcolor: 'transparent',
    },
    annotations: [
      {
        text: total > 0
          ? `<b>${total.toLocaleString()}</b><br><span style="font-size:11px">Total</span>`
          : '<b>—</b>',
        x: 0.5,
        y: 0.5,
        font: {
          size: 16,
          color: isDark ? '#F3F4F6' : '#111827',
        },
        showarrow: false,
        xanchor: 'center',
        yanchor: 'middle',
      },
    ],
    autosize: true,
  }), [isDark, total]);

  const hasData = values.length > 0 && total > 0;

  // Risk badge colors for the summary row
  const riskSummary = useMemo(() => {
    return labels.map((label, i) => ({
      label,
      value: values[i],
      color: colors[i],
      pct: total > 0 ? ((values[i] / total) * 100).toFixed(1) : '0.0',
    }));
  }, [labels, values, colors, total]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: 0.15 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-5 flex flex-col h-full"
    >
      {/* Card Header */}
      <div className="mb-3">
        <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
          Risk Distribution
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Patient population stratified by predicted disease risk level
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

          {/* Summary Badges */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {riskSummary.map(({ label, value, color, pct }) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.3 }}
                className="flex flex-col items-center rounded-xl py-2 px-1"
                style={{ backgroundColor: color + '18' }}
              >
                <span
                  className="text-lg font-bold leading-tight"
                  style={{ color }}
                >
                  {pct}%
                </span>
                <span className="text-[10px] text-gray-500 dark:text-gray-400 text-center leading-tight mt-0.5">
                  {label}
                </span>
                <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300 mt-0.5">
                  {value.toLocaleString()}
                </span>
              </motion.div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
          No risk distribution data available
        </div>
      )}
    </motion.div>
  );
};

export default RiskDistribution;
