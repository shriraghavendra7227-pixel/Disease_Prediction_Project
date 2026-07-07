import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { FiDownload, FiPrinter, FiShare2, FiUser, FiCalendar, FiHeart, FiActivity } from 'react-icons/fi';
import RiskGauge from '../components/RiskGauge';
import ExplainPanel from '../components/ExplainPanel';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

export default function Reports() {
  const [generating, setGenerating] = useState(false);
  const [lastPrediction, setLastPrediction] = useState(null);
  const reportRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('lastPrediction');
    if (saved) {
      try {
        setLastPrediction(JSON.parse(saved));
      } catch (e) {
        console.error('Error parsing last prediction');
      }
    } else {
      // Fetch latest from history if no local storage
      import('axios').then(axios => {
        axios.default.get('/api/history?page=1&per_page=1')
          .then(res => {
            if (res.data && res.data.data && res.data.data.length > 0) {
              setLastPrediction(res.data.data[0]);
            }
          })
          .catch(err => console.error("Could not fetch history for reports", err));
      });
    }
  }, []);

  const handleGeneratePDF = async () => {
    if (!reportRef.current) return;
    setGenerating(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('CardioAI_Clinical_Report.pdf');
    } catch (err) {
      console.error('PDF Generation failed', err);
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'CardioAI Clinical Report',
          text: 'Patient risk prediction report generated via CardioAI Platform.',
        });
      } catch (err) {
        console.error('Share failed', err);
      }
    } else {
      alert('Web Share API not supported in this browser.');
    }
  };

  // Wait for data
  if (!lastPrediction) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const data = lastPrediction;

  return (
    <motion.div
      className="space-y-6 max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Clinical Reports</h2>
          <p className="text-sm text-[var(--text-secondary)]">Generate PDF reports for patients and physicians</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleShare} className="btn-secondary py-2 px-3 text-sm" title="Share">
            <FiShare2 />
          </button>
          <button onClick={handlePrint} className="btn-secondary py-2 px-3 text-sm" title="Print">
            <FiPrinter />
          </button>
          <button onClick={handleGeneratePDF} disabled={generating} className="btn-primary py-2 px-4 text-sm whitespace-nowrap">
            {generating ? 'Generating...' : <><FiDownload className="mr-2" /> Download PDF</>}
          </button>
        </div>
      </motion.div>

      {/* The Printable Report Container */}
      <motion.div variants={itemVariants} className="overflow-x-auto">
        <div 
          ref={reportRef} 
          className="bg-white text-black p-8 sm:p-12 min-w-[800px] shadow-lg border border-gray-200"
          style={{ fontFamily: 'Arial, sans-serif' }}
        >
          {/* Header */}
          <div className="flex justify-between items-center border-b-2 border-gray-200 pb-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                <FiHeart className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 leading-tight">CardioAI</h1>
                <p className="text-sm text-gray-500 font-medium">Enterprise Disease Prediction Platform</p>
              </div>
            </div>
            <div className="text-right text-sm text-gray-500">
              <p>Report ID: {data.id}</p>
              <p>Date: {data.timestamp.split(',')[0]}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            {/* Patient Details */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-200 pb-2">Patient Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Name</span><span className="font-semibold text-gray-900">{data.patient}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Age</span><span className="font-semibold text-gray-900">{data.age}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Gender</span><span className="font-semibold text-gray-900">{data.gender}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Evaluation Date</span><span className="font-semibold text-gray-900">{data.timestamp}</span></div>
              </div>
            </div>

            {/* Model Details */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-200 pb-2">Analysis Context</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Algorithm</span><span className="font-semibold text-gray-900">{data.model}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Confidence</span><span className="font-semibold text-gray-900">{(data.confidence * 100).toFixed(1)}%</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Processing Time</span><span className="font-semibold text-gray-900">{data.processing_ms || 120}ms</span></div>
              </div>
            </div>
          </div>

          {/* Prediction Result */}
          <div className={`p-6 rounded-2xl mb-8 border ${data.prediction === 1 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'} flex items-center justify-between`}>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-1">AI Prediction Result</p>
              <h2 className={`text-3xl font-bold ${data.prediction === 1 ? 'text-red-700' : 'text-green-700'}`}>
                {data.prediction === 1 ? 'High Risk of Heart Disease' : 'Low Risk of Heart Disease'}
              </h2>
            </div>
            <div className="text-right">
              <span className={`text-5xl font-black ${data.prediction === 1 ? 'text-red-600' : 'text-green-600'}`}>
                {data.risk_pct.toFixed(1)}%
              </span>
              <p className="text-sm font-semibold text-gray-500 mt-1">RISK SCORE</p>
            </div>
          </div>

          {/* Recommendation */}
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Clinical Recommendation</h3>
            <p className="text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-200 text-sm leading-relaxed">
              {data.recommendation}
            </p>
          </div>

          {/* XAI */}
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-200 pb-2">Explainable AI (Top 5 Contributing Factors)</h3>
            <div className="space-y-4">
              {data.feature_contributions.slice(0, 5).map((f, i) => {
                const max = Math.max(...data.feature_contributions.map(x => Math.abs(x.importance)));
                const pct = (Math.abs(f.importance) / max) * 100;
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700 font-medium">{f.label}</span>
                      <span className={f.importance > 0 ? 'text-red-600' : 'text-green-600 font-semibold'}>
                        {f.importance > 0 ? '+' : ''}{f.importance.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${f.importance > 0 ? 'bg-red-500' : 'bg-green-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="pt-8 border-t-2 border-gray-200 text-center text-xs text-gray-400 mt-12">
            <p>This report was generated automatically by the CardioAI Machine Learning Platform.</p>
            <p className="mt-1">For clinical investigational use only. Not a substitute for professional medical judgement.</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
