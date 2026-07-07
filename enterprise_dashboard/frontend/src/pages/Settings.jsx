import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMoon, FiSun, FiMonitor, FiBell, FiShield, FiDatabase, FiInfo } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

function ToggleSwitch({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="font-medium text-[var(--text-primary)]">{label}</p>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none ${checked ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'}`}
      >
        <motion.div
          className="absolute top-1 left-1 bg-white rounded-full w-4 h-4 shadow-sm"
          animate={{ x: checked ? 24 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const { isDark, toggle } = useTheme();
  
  // Local state for toggles (mock functionality)
  const [alerts, setAlerts] = useState(true);
  const [reports, setReports] = useState(false);
  const [model, setModel] = useState('xgboost');

  return (
    <motion.div
      className="space-y-6 max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants} className="mb-4">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Settings</h2>
        <p className="text-sm text-[var(--text-secondary)]">Manage your application preferences and data</p>
      </motion.div>

      {/* Appearance */}
      <motion.div variants={itemVariants} className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <FiMonitor className="text-blue-600 dark:text-blue-400 text-xl" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Appearance</h3>
            <p className="text-sm text-[var(--text-secondary)]">Customize the UI theme</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => { if (isDark) toggle(); }}
            className={`p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${!isDark ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-[var(--border)] hover:border-gray-300'}`}
          >
            <FiSun className={`text-2xl ${!isDark ? 'text-primary-600' : 'text-[var(--text-secondary)]'}`} />
            <div className="text-left">
              <p className="font-semibold text-[var(--text-primary)]">Light Mode</p>
              <p className="text-xs text-[var(--text-secondary)]">Clean and bright</p>
            </div>
          </button>
          
          <button
            onClick={() => { if (!isDark) toggle(); }}
            className={`p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${isDark ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-[var(--border)] hover:border-gray-300'}`}
          >
            <FiMoon className={`text-2xl ${isDark ? 'text-primary-600 dark:text-primary-400' : 'text-[var(--text-secondary)]'}`} />
            <div className="text-left">
              <p className="font-semibold text-[var(--text-primary)]">Dark Mode</p>
              <p className="text-xs text-[var(--text-secondary)]">Easy on the eyes</p>
            </div>
          </button>
        </div>
      </motion.div>

      {/* Notifications */}
      <motion.div variants={itemVariants} className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <FiBell className="text-amber-600 dark:text-amber-400 text-xl" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Notifications</h3>
            <p className="text-sm text-[var(--text-secondary)]">Configure alert preferences</p>
          </div>
        </div>
        
        <div className="space-y-2 divide-y divide-[var(--border)]">
          <ToggleSwitch 
            label="High Risk Alerts" 
            description="Get notified immediately when a high risk prediction is made" 
            checked={alerts} 
            onChange={setAlerts} 
          />
          <ToggleSwitch 
            label="Weekly Analytics Report" 
            description="Receive an email summary of weekly prediction metrics" 
            checked={reports} 
            onChange={setReports} 
          />
        </div>
      </motion.div>

      {/* Model Preferences */}
      <motion.div variants={itemVariants} className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <FiDatabase className="text-green-600 dark:text-green-400 text-xl" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Default Model</h3>
            <p className="text-sm text-[var(--text-secondary)]">Select the primary ML algorithm used for inference</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {['XGBoost', 'Random Forest', 'Logistic Regression', 'SVM'].map((m) => {
            const id = m.toLowerCase().replace(' ', '_');
            const isSelected = model === id;
            return (
              <div 
                key={id}
                onClick={() => setModel(id)}
                className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between ${isSelected ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-[var(--border)] hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              >
                <span className={`font-medium ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-[var(--text-primary)]'}`}>{m}</span>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-primary-500' : 'border-gray-400'}`}>
                  {isSelected && <div className="w-2 h-2 bg-primary-500 rounded-full" />}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Privacy & Data */}
      <motion.div variants={itemVariants} className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
            <FiShield className="text-rose-600 dark:text-rose-400 text-xl" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Data & Privacy</h3>
            <p className="text-sm text-[var(--text-secondary)]">Manage your local storage and data export</p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <button className="btn-secondary flex-1 py-2" onClick={() => alert('Data export initiated')}>
            Export All Data
          </button>
          <button className="btn-danger flex-1 py-2 text-white font-semibold rounded-xl" onClick={() => { if(confirm('Are you sure?')) localStorage.clear(); }}>
            Clear Local History
          </button>
        </div>
      </motion.div>

      {/* About */}
      <motion.div variants={itemVariants} className="flex items-center gap-3 justify-center text-[var(--text-secondary)] mt-8">
        <FiInfo />
        <span className="text-sm">CardioAI Enterprise Dashboard v1.0.0 • React + Vite + Flask</span>
      </motion.div>
    </motion.div>
  );
}
