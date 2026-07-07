import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { FiTrendingUp, FiTrendingDown, FiMinus } from 'react-icons/fi'

function useCountUp(target, duration = 1200, decimals = 0) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let start = 0
    const step = (timestamp) => {
      if (!start) start = timestamp
      const progress = Math.min((timestamp - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out-cubic
      setValue(parseFloat((eased * target).toFixed(decimals)))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, decimals])
  return value
}

// Mini sparkline using SVG
function Sparkline({ values = [], color = '#2563EB' }) {
  if (!values.length) return null
  const max = Math.max(...values)
  const min = Math.min(...values)
  const range = max - min || 1
  const w = 80, h = 28, pts = values.length
  const points = values.map((v, i) => {
    const x = (i / (pts - 1)) * w
    const y = h - ((v - min) / range) * h * 0.85 - 2
    return `${x},${y}`
  }).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={points.split(' ').at(-1).split(',')[0]} cy={points.split(' ').at(-1).split(',')[1]} r="3" fill={color} />
    </svg>
  )
}

const TREND_ICONS = {
  up:    <FiTrendingUp  className="text-sm" />,
  down:  <FiTrendingDown className="text-sm" />,
  flat:  <FiMinus       className="text-sm" />,
}

export default function KPICard({
  title,
  value,
  unit = '',
  prefix = '',
  decimals = 0,
  icon: Icon,
  color = 'blue',
  trend = 'up',
  trendValue = '',
  sparkValues = [],
  subtitle = '',
  delay = 0,
}) {
  const animated = useCountUp(parseFloat(value) || 0, 1200, decimals)

  const colorMap = {
    blue  : { border: 'kpi-card-border-blue',   icon: 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400', spark: '#2563EB', trend: 'text-primary-600' },
    cyan  : { border: 'kpi-card-border-cyan',   icon: 'bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400',              spark: '#38BDF8', trend: 'text-sky-600' },
    green : { border: 'kpi-card-border-green',  icon: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',       spark: '#16A34A', trend: 'text-green-600' },
    purple: { border: 'kpi-card-border-purple', icon: 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400',   spark: '#7C3AED', trend: 'text-violet-600' },
    amber : { border: 'kpi-card-border-amber',  icon: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',       spark: '#F59E0B', trend: 'text-amber-600' },
    rose  : { border: 'kpi-card-border-rose',   icon: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',          spark: '#E11D48', trend: 'text-rose-600' },
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <motion.div
      className={`card p-5 ${c.border} flex flex-col gap-3 group gradient-border-card`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: 'easeOut' }}
      whileHover={{ y: -3, boxShadow: '0 8px 32px rgba(0,0,0,0.10)' }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-[var(--text-primary)] mt-1 leading-none">
            {prefix}{typeof value === 'string' && isNaN(value) ? value : `${animated}${unit}`}
          </p>
          {subtitle && (
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${c.icon}`}>
            <Icon className="text-lg" />
          </div>
        )}
      </div>

      {/* Bottom row */}
      <div className="flex items-end justify-between">
        <div className={`flex items-center gap-1 text-xs font-medium ${c.trend}`}>
          {TREND_ICONS[trend]}
          <span>{trendValue}</span>
        </div>
        <Sparkline values={sparkValues} color={c.spark} />
      </div>
    </motion.div>
  )
}
