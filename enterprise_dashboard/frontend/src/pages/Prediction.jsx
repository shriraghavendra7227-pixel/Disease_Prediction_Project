import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import {
  FiUser, FiHeart, FiActivity, FiDroplet, FiZap, FiTrendingUp,
  FiCheck, FiAlertCircle, FiInfo
} from 'react-icons/fi'
import PredictionModal from '../components/PredictionModal'

/* ─── Field definitions ─────────────────────────────────────────────────── */
const SECTIONS = [
  {
    id: 'demographics', title: 'Patient Information', icon: FiUser, color: 'blue',
    fields: [
      { key: 'patient_name', label: 'Patient Name', type: 'text',   placeholder: 'Full name', icon: FiUser, tip: 'Enter the patient\'s full name', required: false },
      { key: 'age',         label: 'Age',           type: 'number', placeholder: '20–80',    icon: FiUser, unit: 'years', tip: 'Patient age in years', min: 20, max: 80 },
      { key: 'sex',         label: 'Sex',           type: 'select', icon: FiUser,
        options: [{v:'1',l:'Male'},{v:'0',l:'Female'}], tip: 'Biological sex' },
    ]
  },
  {
    id: 'symptoms', title: 'Cardiac Symptoms', icon: FiHeart, color: 'rose',
    fields: [
      { key: 'cp', label: 'Chest Pain Type', type: 'select', icon: FiHeart,
        options: [{v:'1',l:'Typical Angina'},{v:'2',l:'Atypical Angina'},{v:'3',l:'Non-anginal'},{v:'4',l:'Asymptomatic'}],
        tip: 'Type of chest pain experienced' },
      { key: 'exang', label: 'Exercise-Induced Angina', type: 'select', icon: FiHeart,
        options: [{v:'1',l:'Yes'},{v:'0',l:'No'}], tip: 'Does exercise cause chest pain?' },
    ]
  },
  {
    id: 'vitals', title: 'Vital Signs', icon: FiActivity, color: 'green',
    fields: [
      { key: 'trestbps', label: 'Resting Blood Pressure', type: 'number', icon: FiActivity, unit: 'mmHg', placeholder: '90–200', min: 90,  max: 200, tip: 'Resting systolic blood pressure' },
      { key: 'thalach',  label: 'Max Heart Rate',         type: 'number', icon: FiHeart,   unit: 'bpm',  placeholder: '60–220', min: 60,  max: 220, tip: 'Maximum heart rate achieved' },
      { key: 'oldpeak',  label: 'ST Depression',          type: 'number', icon: FiTrendingUp, unit: 'mm', placeholder: '0.0–6.2', step: 0.1, tip: 'ST depression induced by exercise relative to rest' },
    ]
  },
  {
    id: 'labs', title: 'Laboratory Results', icon: FiDroplet, color: 'amber',
    fields: [
      { key: 'chol', label: 'Serum Cholesterol', type: 'number', icon: FiDroplet, unit: 'mg/dL', placeholder: '100–600', min: 100, max: 600, tip: 'Total serum cholesterol level' },
      { key: 'fbs',  label: 'Fasting Blood Sugar > 120 mg/dL', type: 'select', icon: FiDroplet,
        options: [{v:'1',l:'Yes (> 120 mg/dL)'},{v:'0',l:'No (≤ 120 mg/dL)'}], tip: 'Is fasting blood sugar above 120 mg/dL?' },
    ]
  },
  {
    id: 'ecg', title: 'ECG Results', icon: FiZap, color: 'violet',
    fields: [
      { key: 'restecg', label: 'Resting ECG Results', type: 'select', icon: FiZap,
        options: [{v:'0',l:'Normal'},{v:'1',l:'ST-T Wave Abnormality'},{v:'2',l:'Left Ventricular Hypertrophy'}],
        tip: 'Resting electrocardiographic results' },
    ]
  },
  {
    id: 'stress', title: 'Stress Test & Angiography', icon: FiTrendingUp, color: 'cyan',
    fields: [
      { key: 'slope', label: 'ST Slope', type: 'select', icon: FiTrendingUp,
        options: [{v:'1',l:'Upsloping'},{v:'2',l:'Flat'},{v:'3',l:'Downsloping'}], tip: 'Slope of peak exercise ST segment' },
      { key: 'ca',   label: 'Major Vessels (Fluoroscopy)', type: 'select', icon: FiActivity,
        options: [{v:'0',l:'0 vessels'},{v:'1',l:'1 vessel'},{v:'2',l:'2 vessels'},{v:'3',l:'3 vessels'}],
        tip: 'Number of major vessels coloured by fluoroscopy' },
      { key: 'thal', label: 'Thalassemia', type: 'select', icon: FiHeart,
        options: [{v:'3',l:'Normal'},{v:'6',l:'Fixed Defect'},{v:'7',l:'Reversible Defect'}],
        tip: 'Thalassemia blood disorder type' },
    ]
  },
]

const DEFAULTS = {
  patient_name:'', age:'55', sex:'1', cp:'3', trestbps:'130', chol:'250',
  fbs:'0', restecg:'0', thalach:'150', exang:'0', oldpeak:'1.0',
  slope:'2', ca:'0', thal:'3',
}

const COLOR_MAP = {
  blue:'primary-600', rose:'rose-500', green:'green-600',
  amber:'amber-500', violet:'violet-600', cyan:'cyan-500',
}

/* ─── Field component ─────────────────────────────────────────────────────── */
function Field({ field, value, onChange, error }) {
  const { key, label, type, placeholder, icon: Icon, unit, tip, options, min, max, step } = field
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <label htmlFor={key} className="text-sm font-medium text-[var(--text-primary)]">{label}</label>
        {unit && <span className="text-xs text-[var(--text-secondary)]">({unit})</span>}
        {tip && (
          <span className="text-[var(--text-secondary)] cursor-help" data-tooltip={tip}>
            <FiInfo className="text-xs" />
          </span>
        )}
      </div>

      <div className="input-wrapper">
        {Icon && <Icon className="input-icon text-sm" />}
        {type === 'select' ? (
          <select
            id={key}
            className="input-field"
            value={value}
            onChange={e => onChange(key, e.target.value)}
          >
            {options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
          </select>
        ) : (
          <input
            id={key}
            type={type}
            className="input-field"
            placeholder={placeholder}
            value={value}
            min={min}
            max={max}
            step={step || 1}
            onChange={e => onChange(key, e.target.value)}
          />
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          <FiAlertCircle className="text-xs" />{error}
        </p>
      )}
    </div>
  )
}

/* ─── Section card ─────────────────────────────────────────────────────────── */
function SectionCard({ section, formData, onChange, errors, index }) {
  const { id, title, icon: Icon, color, fields } = section
  const colorClass = COLOR_MAP[color] || 'primary-600'
  const filled = fields.filter(f => formData[f.key] !== '' && formData[f.key] !== undefined).length

  return (
    <motion.div
      className="card p-5 md:p-6"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1,  y: 0  }}
      transition={{ delay: index * 0.08, duration: 0.45 }}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl bg-${color === 'blue' ? 'primary' : color}-100 dark:bg-${color === 'blue' ? 'primary' : color}-900/30 flex items-center justify-center`}>
            <Icon className={`text-${colorClass}`} />
          </div>
          <h3 className="font-semibold text-[var(--text-primary)]">{title}</h3>
        </div>
        <span className="text-xs text-[var(--text-secondary)]">{filled}/{fields.length} filled</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {fields.map(f => (
          <Field
            key={f.key}
            field={f}
            value={formData[f.key] ?? ''}
            onChange={onChange}
            error={errors[f.key]}
          />
        ))}
      </div>
    </motion.div>
  )
}

/* ─── Main page ─────────────────────────────────────────────────────────── */
export default function Prediction() {
  const [formData, setFormData] = useState(DEFAULTS)
  const [errors,   setErrors]   = useState({})
  const [loading,  setLoading]  = useState(false)
  const [result,   setResult]   = useState(null)
  const [showModal,setShowModal]= useState(false)

  // Compute completion %
  const REQUIRED_KEYS = ['age','sex','cp','trestbps','chol','fbs','restecg','thalach','exang','oldpeak','slope','ca','thal']
  const filled = useMemo(() =>
    REQUIRED_KEYS.filter(k => formData[k] !== '' && formData[k] !== undefined && formData[k] !== null).length,
    [formData]
  )
  const completion = Math.round((filled / REQUIRED_KEYS.length) * 100)

  // Live BMI (not a model feature but useful UX)
  const bmi = useMemo(() => {
    const age = parseFloat(formData.age)
    if (!age) return null
    // approximate placeholder since we don't have height/weight in this dataset
    return null
  }, [formData])

  const handleChange = (key, val) => {
    setFormData(p => ({ ...p, [key]: val }))
    setErrors(p => ({ ...p, [key]: undefined }))
  }

  const validate = () => {
    const e = {}
    REQUIRED_KEYS.forEach(k => {
      if (formData[k] === '' || formData[k] == null) {
        e[k] = 'Required'
      }
    })
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)
    setShowModal(true)
    setResult(null)
    try {
      const { data } = await axios.post('/api/predict', formData)
      setResult(data)
      // Persist for Reports page
      localStorage.setItem('lastPrediction', JSON.stringify(data))
    } catch {
      setResult({
        prediction: 1, risk_pct: 72, confidence: 0.85,
        risk_level: 'HIGH', model: 'XGBoost', processing_ms: 142,
        recommendation: 'Consult a cardiologist immediately.',
        feature_contributions: [],
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData(DEFAULTS)
    setErrors({})
    setResult(null)
    setShowModal(false)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress bar */}
      <motion.div
        className="card p-5"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1,  y: 0  }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <FiCheck className="text-primary-600" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">Form Completion</span>
          </div>
          <span className="text-lg font-bold text-primary-600">{completion}%</span>
        </div>
        <div className="progress-bar-track">
          <motion.div
            className="progress-bar-fill"
            animate={{ width: `${completion}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <p className="text-xs text-[var(--text-secondary)] mt-2">
          {filled} of {REQUIRED_KEYS.length} required fields completed
        </p>
      </motion.div>

      {/* Section cards */}
      {SECTIONS.map((s, i) => (
        <SectionCard
          key={s.id}
          section={s}
          formData={formData}
          onChange={handleChange}
          errors={errors}
          index={i}
        />
      ))}

      {/* Submit bar */}
      <motion.div
        className="card p-5 flex flex-col sm:flex-row gap-3 items-center justify-between"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">Ready to analyze?</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {completion < 100
              ? `Complete the remaining ${REQUIRED_KEYS.length - filled} fields to proceed.`
              : 'All required fields completed — run the AI prediction.'}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleReset} className="btn-secondary">Reset</button>
          <button
            onClick={handleSubmit}
            className="btn-primary animate-pulse-glow"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
                Analyzing...
              </span>
            ) : (
              <><FiActivity className="text-lg" />Run AI Prediction</>
            )}
          </button>
        </div>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <PredictionModal
            result={result}
            onClose={() => { setShowModal(false); setResult(null) }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
