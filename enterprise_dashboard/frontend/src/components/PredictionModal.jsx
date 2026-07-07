import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiClock, FiCpu, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi'
import RiskGauge    from './RiskGauge'
import ExplainPanel from './ExplainPanel'

const LOADING_STEPS = [
  'Collecting patient information...',
  'Normalizing features...',
  'Running Logistic Regression...',
  'Running Support Vector Machine...',
  'Running Random Forest...',
  'Running XGBoost...',
  'Selecting best prediction...',
  'Generating explainable AI...',
  'Preparing report...',
]

// Animated ECG / heartbeat waveform SVG
function HeartbeatLine() {
  return (
    <svg viewBox="0 0 300 60" className="w-full max-w-xs" fill="none">
      <motion.polyline
        points="0,30 40,30 55,10 65,50 75,20 85,40 100,30 300,30"
        stroke="#2563EB"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: 'easeInOut', repeat: Infinity, repeatType: 'loop', repeatDelay: 0.5 }}
      />
    </svg>
  )
}

// Rotating ring
function ProcessingRing({ color = '#2563EB' }) {
  return (
    <div className="relative w-20 h-20 flex items-center justify-center">
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ border: `3px solid ${color}20` }}
      />
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          border: `3px solid transparent`,
          borderTopColor: color,
          borderRightColor: color,
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
      />
      <FiCpu className="text-2xl" style={{ color }} />
    </div>
  )
}

export default function PredictionModal({ onClose, result = null }) {
  const [step, setStep]       = useState(0)
  const [done, setDone]       = useState(false)
  const [tab,  setTab]        = useState('result')

  // Step through loading messages
  useEffect(() => {
    if (result) {
      const timer = setInterval(() => {
        setStep(s => {
          if (s >= LOADING_STEPS.length - 1) {
            clearInterval(timer)
            setTimeout(() => setDone(true), 400)
            return s
          }
          return s + 1
        })
      }, 400)
      return () => clearInterval(timer)
    }
  }, [result])

  const isHighRisk = result && result.risk_pct >= 60

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && done && onClose()}>
      <motion.div
        className="relative w-full max-w-2xl mx-4 card dark:bg-gray-900 overflow-hidden max-h-[90vh] overflow-y-auto"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1,   y: 0  }}
        exit  ={{ opacity: 0, scale: 0.9,  y: 20 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {/* Gradient top stripe */}
        <div className={`h-1.5 w-full ${isHighRisk && done ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-primary-600 to-accent-400'}`} />

        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {done ? 'Prediction Result' : 'AI Analysis in Progress'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {done ? `Processed in ${result?.processing_ms || 0}ms` : 'Please wait...'}
            </p>
          </div>
          {done && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-[var(--text-secondary)] transition-colors"
            >
              <FiX />
            </button>
          )}
        </div>

        {/* ── LOADING STATE ── */}
        <AnimatePresence mode="wait">
          {!done && (
            <motion.div
              key="loading"
              className="px-6 pb-8 flex flex-col items-center gap-6"
              exit={{ opacity: 0, y: -20 }}
            >
              <ProcessingRing color="#2563EB" />
              <HeartbeatLine />

              {/* Step list */}
              <div className="w-full space-y-2">
                {LOADING_STEPS.map((s, i) => (
                  <motion.div
                    key={i}
                    className="flex items-center gap-3 text-sm"
                    initial={{ opacity: 0.2 }}
                    animate={{ opacity: i <= step ? 1 : 0.25 }}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                      i < step  ? 'bg-green-500 text-white' :
                      i === step ? 'bg-primary-500 text-white animate-pulse' :
                      'bg-gray-200 dark:bg-gray-700 text-transparent'
                    }`}>
                      {i < step ? '✓' : i === step ? '…' : ''}
                    </div>
                    <span className={i <= step ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}>
                      {s}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── RESULT STATE ── */}
          {done && result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1,  y: 0  }}
              className="px-6 pb-6"
            >
              {/* Tabs */}
              <div className="flex gap-2 mb-6 border-b border-[var(--border)]">
                {['result', 'explanation'].map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`pb-3 px-1 text-sm font-semibold capitalize transition-colors border-b-2 ${
                      tab === t
                        ? 'border-primary-600 text-primary-600 dark:text-accent-400 dark:border-accent-400'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t === 'result' ? 'Prediction Result' : 'AI Explanation'}
                  </button>
                ))}
              </div>

              {tab === 'result' && (
                <div className="space-y-6">
                  {/* Gauge + meta */}
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <RiskGauge
                      riskPct={result.risk_pct}
                      confidence={result.confidence}
                      isHighRisk={isHighRisk}
                    />
                    <div className="flex-1 space-y-3">
                      {[
                        { label: 'Prediction',    value: result.prediction === 1 ? 'Disease Detected' : 'No Disease', icon: result.prediction === 1 ? FiAlertTriangle : FiCheckCircle },
                        { label: 'Model Used',    value: result.model,            icon: FiCpu       },
                        { label: 'Processing Time', value: `${result.processing_ms}ms`, icon: FiClock  },
                        { label: 'Risk Level',    value: result.risk_level,        icon: FiAlertTriangle },
                      ].map(({ label, value, icon: Icon }) => (
                        <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                          <Icon className="text-primary-500 flex-shrink-0" />
                          <div>
                            <p className="text-xs text-[var(--text-secondary)]">{label}</p>
                            <p className="text-sm font-semibold text-[var(--text-primary)]">{value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className={`p-4 rounded-2xl border ${
                    isHighRisk
                      ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                      : result.risk_pct >= 40
                      ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                      : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                  }`}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">Clinical Recommendation</p>
                    <p className="text-sm text-[var(--text-primary)]">{result.recommendation}</p>
                  </div>

                  {/* Disclaimer */}
                  <p className="text-xs text-[var(--text-secondary)] text-center">
                    ⚠️ For educational purposes only. Always consult a qualified healthcare professional.
                  </p>
                </div>
              )}

              {tab === 'explanation' && (
                <ExplainPanel
                  features={result.feature_contributions || []}
                  prediction={result.prediction}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
