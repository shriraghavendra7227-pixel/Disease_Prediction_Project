import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MdDashboard, MdOutlineAnalytics, MdHistory, MdSettings
} from 'react-icons/md'
import {
  FiActivity, FiFileText, FiChevronLeft, FiChevronRight, FiHeart
} from 'react-icons/fi'

const NAV_ITEMS = [
  { to: '/dashboard', icon: MdDashboard,      label: 'Dashboard' },
  { to: '/predict',   icon: FiActivity,        label: 'Prediction' },
  { to: '/analytics', icon: MdOutlineAnalytics,label: 'Analytics'  },
  { to: '/history',   icon: MdHistory,          label: 'History'   },
  { to: '/reports',   icon: FiFileText,         label: 'Reports'   },
  { to: '/settings',  icon: MdSettings,         label: 'Settings'  },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  // Sync CSS variable with collapsed state
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--sidebar-w', collapsed ? '72px' : '260px'
    )
  }, [collapsed])

  return (
    <motion.aside
      className="sidebar glass shadow-glass dark:shadow-glass-dark"
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/20 dark:border-white/5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-accent-400 flex items-center justify-center flex-shrink-0 shadow-glow">
          <FiHeart className="text-white text-lg" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <span className="font-bold text-lg gradient-text-warm">CardioAI</span>
              <p className="text-[11px] text-[var(--text-secondary)] -mt-0.5">Health Platform</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 mt-2">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to
          return (
            <NavLink
              key={to}
              to={to}
              className={`nav-item ${active ? 'active' : ''}`}
              title={collapsed ? label : ''}
            >
              {/* Active indicator */}
              {active && (
                <motion.div
                  layoutId="active-pill"
                  className="absolute inset-0 rounded-xl bg-primary-500/10 dark:bg-accent-400/10"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <Icon className="text-xl flex-shrink-0 relative z-10" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    className="relative z-10 text-sm"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="p-3 border-t border-white/20 dark:border-white/5">
        <button
          onClick={() => setCollapsed(p => !p)}
          className="nav-item w-full justify-center hover:bg-primary-50 dark:hover:bg-white/5"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed
            ? <FiChevronRight className="text-xl" />
            : <><FiChevronLeft className="text-xl" /><span className="text-sm">Collapse</span></>
          }
        </button>
      </div>
    </motion.aside>
  )
}
