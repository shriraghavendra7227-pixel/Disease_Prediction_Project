import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import Sidebar from './components/Sidebar'
import TopBar  from './components/TopBar'
import Landing    from './pages/Landing'
import Dashboard  from './pages/Dashboard'
import Prediction from './pages/Prediction'
import Analytics  from './pages/Analytics'
import History    from './pages/History'
import Reports    from './pages/Reports'
import Settings   from './pages/Settings'

/* Shared layout: sidebar + topbar + main content */
function AppLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div
        className="flex-1 flex flex-col min-h-screen transition-all duration-300"
        style={{ marginLeft: 'calc(var(--sidebar-w) + 1rem + 1rem)' }}
      >
        <TopBar />
        <main className="flex-1 p-6 pt-24">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"          element={<Landing />} />
          <Route                   element={<AppLayout />}>
            <Route path="dashboard"  element={<Dashboard />} />
            <Route path="predict"    element={<Prediction />} />
            <Route path="analytics"  element={<Analytics />} />
            <Route path="history"    element={<History />} />
            <Route path="reports"    element={<Reports />} />
            <Route path="settings"   element={<Settings />} />
            <Route path="*"          element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}
