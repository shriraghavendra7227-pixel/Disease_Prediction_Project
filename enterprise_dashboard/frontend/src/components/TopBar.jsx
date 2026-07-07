import { useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { motion } from 'framer-motion'
import { FiSun, FiMoon, FiBell, FiSearch } from 'react-icons/fi'

const PAGE_TITLES = {
  '/dashboard' : { title: 'Dashboard',        sub: 'Real-time analytics overview' },
  '/predict'   : { title: 'AI Prediction',    sub: 'Enter patient data for risk assessment' },
  '/analytics' : { title: 'Analytics',        sub: 'Deep-dive model performance metrics' },
  '/history'   : { title: 'Prediction History', sub: 'All past predictions & outcomes' },
  '/reports'   : { title: 'Reports',          sub: 'Generate and export clinical reports' },
  '/settings'  : { title: 'Settings',         sub: 'Preferences & configuration' },
}

export default function TopBar() {
  const { isDark, toggle } = useTheme()
  const location = useLocation()
  const page = PAGE_TITLES[location.pathname] || { title: 'CardioAI', sub: '' }

  const now = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
  })

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="fixed top-4 right-4 z-40 flex items-center gap-4"
      style={{
        left: 'calc(var(--sidebar-w) + 1rem + 1rem)',
        transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1)'
      }}
    >
      {/* Page title */}
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--text-primary)] leading-tight">{page.title}</h1>
        <p className="text-xs text-[var(--text-secondary)]">{page.sub}</p>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* Date */}
        <span className="text-xs text-[var(--text-secondary)] hidden md:block px-3 py-1.5 rounded-lg bg-white/60 dark:bg-white/5 border border-[var(--border)]">
          {now}
        </span>

        {/* Search trigger */}
        <button
          className="glass-card w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-primary-600 transition-colors"
          aria-label="Search"
        >
          <FiSearch className="text-base" />
        </button>

        {/* Notification */}
        <button
          className="glass-card w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-primary-600 transition-colors relative"
          aria-label="Notifications"
        >
          <FiBell className="text-base" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
        </button>

        {/* Dark mode toggle */}
        <button
          onClick={toggle}
          className="glass-card w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-primary-600 dark:hover:text-accent-400 transition-colors"
          aria-label="Toggle theme"
        >
          <motion.div
            initial={false}
            animate={{ rotate: isDark ? 0 : 180 }}
            transition={{ duration: 0.4 }}
          >
            {isDark ? <FiSun className="text-base" /> : <FiMoon className="text-base" />}
          </motion.div>
        </button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-accent-400 flex items-center justify-center text-white text-sm font-bold shadow-glow cursor-pointer">
          Dr
        </div>
      </div>
    </motion.header>
  )
}
