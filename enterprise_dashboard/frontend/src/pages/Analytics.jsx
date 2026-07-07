import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiDownload } from 'react-icons/fi';
import ROCCurve from '../components/charts/ROCCurve';
import ModelComparison from '../components/charts/ModelComparison';
import RiskDistribution from '../components/charts/RiskDistribution';
import FeatureImportance from '../components/charts/FeatureImportance';
import ConfusionMatrix from '../components/charts/ConfusionMatrix';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7d');
  const [selectedModel, setSelectedModel] = useState('all');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const res = await axios.get('/api/analytics');
        setData(res.data);
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [dateRange, selectedModel]);

  if (loading && !data) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <motion.div
      className="space-y-6 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* Filter Bar */}
      <motion.div variants={itemVariants} className="card p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <select
            className="input-field py-2 w-auto bg-gray-50 dark:bg-gray-800"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
          >
            <option value="all">All Models</option>
            <option value="xgboost">XGBoost</option>
            <option value="random_forest">Random Forest</option>
            <option value="svm">SVM</option>
            <option value="logistic">Logistic Regression</option>
          </select>
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
            {['24h', '7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  dateRange === range
                    ? 'bg-white dark:bg-gray-600 shadow-sm text-primary-600 dark:text-accent-400'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        <button className="btn-secondary py-2 px-4 text-sm">
          <FiDownload className="mr-2" /> Export CSV
        </button>
      </motion.div>

      {/* Full width ROC Curve */}
      <motion.div variants={itemVariants} className="card p-5 h-[450px]">
        <ROCCurve data={data} />
      </motion.div>

      {/* Grid Row 2: Model Comparison & Risk Distribution */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 h-[400px]">
          <ModelComparison data={data} />
        </div>
        <div className="card p-5 h-[400px]">
          <RiskDistribution data={data} />
        </div>
      </motion.div>

      {/* Grid Row 3: Feature Importance & Confusion Matrix */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 h-[400px]">
          <FeatureImportance data={data} />
        </div>
        <div className="card p-5 h-[400px]">
          <ConfusionMatrix data={data} />
        </div>
      </motion.div>
    </motion.div>
  );
}
