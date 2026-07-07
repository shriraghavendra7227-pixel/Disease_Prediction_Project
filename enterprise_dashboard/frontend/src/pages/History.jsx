import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiSearch, FiDownload, FiChevronUp, FiChevronDown, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

export default function History() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('timestamp');
  const [sortDir, setSortDir] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const perPage = 10;

  useEffect(() => {
    async function fetchHistory() {
      setLoading(true);
      try {
        const res = await axios.get(`/api/history?page=${currentPage}&per_page=${perPage}`);
        setData(res.data.data);
        setTotalItems(res.data.total);
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, [currentPage]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filteredData = useMemo(() => {
    let result = [...data];
    if (searchQuery) {
      const lowerQ = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.patient.toLowerCase().includes(lowerQ) ||
        item.id.toLowerCase().includes(lowerQ)
      );
    }
    
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    
    return result;
  }, [data, searchQuery, sortField, sortDir]);

  const totalPages = Math.ceil(totalItems / perPage);

  const exportCSV = () => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(',');
    const csvContent = data.map(row => Object.values(row).join(',')).join('\n');
    const blob = new Blob([headers + '\n' + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'predictions_history.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      className="space-y-6 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Prediction History</h2>
          <p className="text-sm text-[var(--text-secondary)]">Review and export past AI predictions</p>
        </div>
        <button onClick={exportCSV} className="btn-secondary py-2 text-sm">
          <FiDownload className="mr-2" /> Export to CSV
        </button>
      </motion.div>

      <motion.div variants={itemVariants} className="card overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] bg-gray-50/50 dark:bg-gray-800/30">
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Search by Patient Name or ID..."
              className="input-field pl-9 py-2 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table w-full">
            <thead>
              <tr>
                {['ID', 'Patient', 'Age', 'Gender', 'Risk %', 'Prediction', 'Confidence', 'Model', 'Timestamp', 'Processing'].map((col) => (
                  <th key={col} onClick={() => handleSort(col.toLowerCase())} className="whitespace-nowrap hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="flex items-center gap-1">
                      {col}
                      {sortField === col.toLowerCase() && (
                        sortDir === 'asc' ? <FiChevronUp /> : <FiChevronDown />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 10 }).map((_, j) => (
                      <td key={j}><div className="skeleton h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-[var(--text-secondary)]">
                    No predictions found.
                  </td>
                </tr>
              ) : (
                filteredData.map((row) => (
                  <tr key={row.id}>
                    <td className="font-mono text-xs text-[var(--text-secondary)]">{row.id}</td>
                    <td className="font-medium text-[var(--text-primary)]">{row.patient}</td>
                    <td>{row.age}</td>
                    <td>{row.gender}</td>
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
                    <td>{(row.confidence * 100).toFixed(1)}%</td>
                    <td className="text-[var(--text-secondary)] text-xs">{row.model}</td>
                    <td className="text-[var(--text-secondary)] text-xs whitespace-nowrap">{row.timestamp}</td>
                    <td className="text-[var(--text-secondary)] text-xs">{row.processing_ms}ms</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-[var(--border)] flex items-center justify-between text-sm">
          <span className="text-[var(--text-secondary)]">
            Showing {((currentPage - 1) * perPage) + 1} to {Math.min(currentPage * perPage, totalItems)} of {totalItems} entries
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-[var(--border)] hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
            >
              <FiChevronLeft />
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-2 rounded-lg border border-[var(--border)] hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
            >
              <FiChevronRight />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
