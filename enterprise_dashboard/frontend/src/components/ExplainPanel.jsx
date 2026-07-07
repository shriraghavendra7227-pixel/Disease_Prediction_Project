import { motion } from 'framer-motion'

function getContributionColor(importance, prediction) {
  // positive contributor = increases risk, negative = reduces
  const colors = [
    '#DC2626','#EF4444','#F97316','#F59E0B','#EAB308',
    '#16A34A','#2563EB','#7C3AED','#EC4899','#06B6D4',
  ]
  return colors[Math.floor(Math.random() * 5)] // simplified
}

export default function ExplainPanel({ features = [], prediction = 1 }) {
  const top = features.slice(0, 8)
  const maxVal = Math.max(...top.map(f => f.importance), 1)

  return (
    <motion.div
      className="space-y-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-[var(--text-primary)]">Feature Contributions</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">SHAP-style explainability</p>
        </div>
        <span className="badge badge-neutral text-xs">XAI</span>
      </div>

      {top.map((f, i) => {
        const barPct = (f.importance / maxVal) * 100
        const isHigh = i < 3
        const barColor = isHigh
          ? (prediction === 1 ? '#EF4444' : '#16A34A')
          : '#2563EB'

        return (
          <div key={f.feature} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--text-primary)]">{f.label}</span>
              <span
                className="text-xs font-bold"
                style={{ color: isHigh ? (prediction === 1 ? '#EF4444' : '#16A34A') : '#64748B' }}
              >
                {prediction === 1 && isHigh ? '+' : ''}{f.importance.toFixed(1)}%
              </span>
            </div>
            <div className="progress-bar-track">
              <motion.div
                className="feature-bar-fill"
                style={{ backgroundColor: barColor }}
                initial={{ width: 0 }}
                animate={{ width: `${barPct}%` }}
                transition={{ delay: 0.5 + i * 0.08, duration: 0.7, ease: 'easeOut' }}
              />
            </div>
          </div>
        )
      })}

      <p className="text-xs text-[var(--text-secondary)] mt-4 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
        ℹ️ Feature importance values show each variable's relative contribution to the prediction outcome based on the XGBoost model's learned weights.
      </p>
    </motion.div>
  )
}
