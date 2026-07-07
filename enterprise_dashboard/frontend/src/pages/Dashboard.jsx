import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiActivity, FiCpu, FiTrendingUp, FiUsers } from 'react-icons/fi';
import KPICard from '../components/KPICard';
import ModelComparison from '../components/charts/ModelComparison';
import RiskDistribution from '../components/charts/RiskDistribution';
import ROCCurve from '../components/charts/ROCCurve';
import FeatureImportance from '../components/charts/FeatureImportance';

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

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await axios.get('/api/analytics');
        setData(res.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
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
      {/* KPI Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Model Accuracy"
          value={data.summary.model_accuracy}
          unit="%"
          icon={FiActivity}
          color="blue"
          trend="up"
          trendValue="+1.2%"
          sparkValues={[85, 86, 85.5, 87, 88, 88.52]}
        />
        <KPICard
          title="Best Model"
          value={data.summary.best_model}
          icon={FiCpu}
          color="cyan"
          trend="flat"
          trendValue="Stable"
          sparkValues={[1, 1, 1, 1, 1, 1]}
        />
        <KPICard
          title="ROC-AUC Score"
          value={0.9589}
          decimals={4}
          icon={FiTrendingUp}
          color="green"
          trend="up"
          trendValue="0.95"
          sparkValues={[0.92, 0.93, 0.94, 0.95, 0.9589]}
        />
        <KPICard
          title="Total Predictions"
          value={data.summary.total_predictions}
          icon={FiUsers}
          color="purple"
          trend="up"
          trendValue="+12 today"
          sparkValues={data.prediction_trend.map(t => t.count)}
        />
      </motion.div>

      {/* Grid: Model Comparison & Risk Distribution */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 h-[400px]">
          <ModelComparison data={data} />
        </div>
        <div className="card p-5 h-[400px]">
          <RiskDistribution data={data} />
        </div>
      </motion.div>

      {/* Full width ROC Curve */}
      <motion.div variants={itemVariants} className="card p-5 h-[450px]">
        <ROCCurve data={data} />
      </motion.div>

      {/* Grid: Feature Importance & Mini History */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 h-[400px]">
          <FeatureImportance data={data} />
        </div>
        <div className="card p-5 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Recent Predictions</h3>
              <p className="text-xs text-[var(--text-secondary)]">Last 5 processed patients</p>
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Age/Sex</th>
                  <th>Risk</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_predictions && data.recent_predictions.map((row, i) => (
                  <tr key={i}>
                    <td className="font-medium text-[var(--text-primary)]">{row.patient}</td>
                    <td className="text-sm">{row.age} / {row.gender.charAt(0)}</td>
                    <td>
                      <span className={`font-semibold ${row.risk_pct >= 60 ? 'text-red-500' : row.risk_pct >= 30 ? 'text-amber-500' : 'text-green-500'}`}>
                        {row.risk_pct.toFixed(1)}%
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${row.prediction === 1 ? 'badge-danger' : 'badge-success'}`}>
                        {row.prediction === 1 ? 'Disease' : 'No Disease'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
