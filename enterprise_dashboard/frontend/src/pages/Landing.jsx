import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiActivity, FiShield, FiCpu, FiTrendingUp } from 'react-icons/fi';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
};

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Animated Background */}
      <div className="mesh-bg">
        <div className="mesh-blob mesh-blob-1" />
        <div className="mesh-blob mesh-blob-2" />
        <div className="mesh-blob mesh-blob-3" />
        <div className="grid-overlay" />
      </div>

      <motion.div
        className="relative z-10 w-full max-w-6xl mx-auto px-6 py-20 flex flex-col items-center text-center"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* Badge */}
        <motion.div variants={itemVariants} className="mb-6">
          <span className="badge badge-neutral px-4 py-1.5 text-sm">
            v1.0 • Enterprise Edition
          </span>
        </motion.div>

        {/* Hero Headline */}
        <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
          <span className="gradient-text pb-2 inline-block">CardioAI</span>
          <br />
          <span className="text-[var(--text-primary)]">Disease Prediction Platform</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p variants={itemVariants} className="text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto mb-10 leading-relaxed">
          Predict disease risk using advanced machine learning algorithms with explainable AI and real-time analytics.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button onClick={() => navigate('/predict')} className="btn-primary w-full sm:w-auto text-lg px-8 py-3.5">
            Start Prediction <FiArrowRight className="ml-2" />
          </button>
          <button onClick={() => navigate('/analytics')} className="btn-secondary w-full sm:w-auto text-lg px-8 py-3.5">
            View Analytics
          </button>
        </motion.div>

        {/* Heart Animation & Stats */}
        <motion.div variants={itemVariants} className="w-full max-w-4xl mx-auto mb-20 relative">
          <div className="flex flex-col md:flex-row items-center justify-center gap-12 p-8 glass-card rounded-[32px]">
            {/* Animated Heart */}
            <div className="relative w-40 h-40 flex items-center justify-center flex-shrink-0">
              <div className="absolute inset-0 bg-red-500/20 rounded-full blur-2xl animate-pulse" />
              <svg viewBox="0 0 24 24" className="w-24 h-24 text-red-500 animate-heartbeat drop-shadow-2xl">
                <path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </div>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-6 w-full text-left">
              <div>
                <p className="text-3xl font-bold text-[var(--text-primary)]">303</p>
                <p className="text-sm text-[var(--text-secondary)]">Patients Analyzed</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-green-500">95.89%</p>
                <p className="text-sm text-[var(--text-secondary)]">AUC Score</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-[var(--text-primary)]">4</p>
                <p className="text-sm text-[var(--text-secondary)]">ML Models</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-accent-500">Sub-sec</p>
                <p className="text-sm text-[var(--text-secondary)]">Real-time Analysis</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full text-left">
          {[
            { title: 'Explainable AI', icon: FiActivity, desc: 'Understand feature importance and prediction rationale with SHAP values.' },
            { title: 'Multi-Model', icon: FiCpu, desc: 'Compares XGBoost, Random Forest, SVM, and Logistic Regression instantly.' },
            { title: 'Real-time Analytics', icon: FiTrendingUp, desc: 'Live dashboards tracking accuracy, predictions, and demographic distributions.' },
            { title: 'HIPAA Compliant', icon: FiShield, desc: 'Enterprise-grade security architecture designed for healthcare data.' }
          ].map((f, i) => (
            <motion.div key={i} variants={itemVariants} className="card p-6 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4">
                <f.icon className="text-2xl text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{f.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div variants={itemVariants} className="mt-16">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-primary-600 transition-colors font-medium">
            Go to Dashboard <FiArrowRight />
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
