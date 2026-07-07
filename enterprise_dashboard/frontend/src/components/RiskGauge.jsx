import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const SIZE = 200
const STROKE = 16
const R = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * R

function getRiskColor(pct) {
  if (pct >= 70) return { stroke: '#DC2626', bg: 'rgba(220,38,38,0.1)', text: '#DC2626', label: 'HIGH RISK', badge: 'badge-danger' }
  if (pct >= 40) return { stroke: '#F59E0B', bg: 'rgba(245,158,11,0.1)', text: '#F59E0B', label: 'MODERATE RISK', badge: 'badge-warning' }
  return       { stroke: '#16A34A', bg: 'rgba(22,163,74,0.1)',  text: '#16A34A', label: 'LOW RISK',  badge: 'badge-success' }
}

function useCountUp(target, duration = 1000) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let start; const step = (ts) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      setValue(Math.round((1 - Math.pow(1-p, 3)) * target))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target])
  return value
}

export default function RiskGauge({ riskPct = 0, confidence = 0, isHighRisk = false }) {
  const c     = getRiskColor(riskPct)
  const count = useCountUp(Math.round(riskPct))
  const dash  = CIRCUMFERENCE * (1 - riskPct / 100)

  return (
    <motion.div
      className="flex flex-col items-center gap-4"
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      {/* Gauge SVG */}
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        {/* Pulse ring for high risk */}
        {isHighRisk && (
          <div
            className="absolute inset-0 rounded-full"
            style={{
              animation: 'pulseRing 2s ease-in-out infinite',
              border: `3px solid ${c.stroke}`,
            }}
          />
        )}

        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="rotate-[-90deg]">
          {/* Track */}
          <circle
            cx={SIZE/2} cy={SIZE/2} r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE}
            className="text-gray-100 dark:text-gray-800"
          />
          {/* Fill */}
          <motion.circle
            cx={SIZE/2} cy={SIZE/2} r={R}
            fill="none"
            stroke={c.stroke}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={{ strokeDashoffset: CIRCUMFERENCE }}
            animate={{ strokeDashoffset: dash }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
            style={{ filter: `drop-shadow(0 0 8px ${c.stroke}80)` }}
          />
        </svg>

        {/* Center content */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-full"
          style={{ background: c.bg }}
        >
          <span className="text-4xl font-black" style={{ color: c.text }}>
            {count}<span className="text-xl font-bold">%</span>
          </span>
          <span className="text-xs font-semibold text-[var(--text-secondary)] mt-0.5">RISK SCORE</span>
        </div>
      </div>

      {/* Risk label */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex flex-col items-center gap-2"
      >
        <span className={`badge text-sm px-4 py-1.5 ${c.badge}`}>
          {c.label}
        </span>
        <p className="text-sm text-[var(--text-secondary)]">
          Confidence: <strong style={{ color: c.text }}>{(confidence * 100).toFixed(1)}%</strong>
        </p>
      </motion.div>
    </motion.div>
  )
}
