import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  History, Search, Filter, Calendar, 
  Stethoscope, ChevronRight, FileText, 
  Download, Trash2, AlertCircle, RefreshCw
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { diagnosisService } from '../services';
import { LoadingSpinner, SeverityBadge, PageHeader, EmptyState } from '../components/UI';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await diagnosisService.getHistory({ page, limit: 10 });
      setHistory(res.data.data.history);
      setTotal(res.data.data.total);
    } catch (err) {
      toast.error('Failed to load diagnosis history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this diagnosis record?')) return;
    try {
      await diagnosisService.delete(id);
      toast.success('Record deleted');
      fetchHistory();
    } catch (err) {
      toast.error('Failed to delete record');
    }
  };

  const filtered = history.filter(item => 
    item.diseases?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Navbar />
      <div className="pt-16">
        <div className="page-container">
          <PageHeader 
            title="Diagnosis History" 
            subtitle="View and manage your previous health checks"
            action={
              <Link to="/diagnosis" className="btn-primary text-sm flex items-center gap-2">
                <Stethoscope className="w-4 h-4" /> New Check
              </Link>
            }
          />

          {/* Filters & Search */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search by disease name..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary py-2 px-4 flex items-center gap-2 text-sm">
                <Filter className="w-4 h-4" /> Filter
              </button>
              <button onClick={fetchHistory} className="btn-secondary py-2 px-4 flex items-center gap-2 text-sm">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-20"><LoadingSpinner text="Fetching your records..." /></div>
          ) : filtered.length > 0 ? (
            <div className="space-y-4">
              {filtered.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card-hover p-5 flex flex-col md:flex-row items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <Stethoscope className="w-6 h-6 text-blue-400" />
                  </div>

                  <div className="flex-1 text-center md:text-left">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-1">
                      <h3 className="text-white font-bold text-lg">{item.diseases?.name || 'Unknown Condition'}</h3>
                      <SeverityBadge level={item.diseases?.severity_level} />
                      <span className="text-cyan-400 text-sm font-bold">{item.top_confidence}% Match</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 text-xs">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(item.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                      <span className="flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> {item.symptom_ids?.length} Symptoms analyzed</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto">
                    <Link to={`/diagnosis/result/${item.id}`} className="flex-1 md:flex-none btn-secondary py-2 px-4 text-xs flex items-center justify-center gap-2">
                      <FileText className="w-4 h-4" /> View Report
                    </Link>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-slate-500 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/5 border border-transparent hover:border-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}

              {/* Pagination */}
              {total > 10 && (
                <div className="flex justify-center gap-2 pt-8">
                  <button 
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="btn-secondary py-1.5 px-4 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <div className="flex items-center px-4 text-slate-400 text-sm">
                    Page {page} of {Math.ceil(total / 10)}
                  </div>
                  <button 
                    disabled={page >= Math.ceil(total / 10)}
                    onClick={() => setPage(p => p + 1)}
                    className="btn-secondary py-1.5 px-4 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          ) : (
            <EmptyState 
              icon={History}
              title={search ? "No records found" : "Your history is empty"}
              description={search ? "Try searching for a different condition name." : "You haven't completed any symptom checks yet. Start one today!"}
              action={
                <Link to="/diagnosis" className="btn-primary text-sm flex items-center gap-2">
                  <Stethoscope className="w-4 h-4" /> Start Diagnosis
                </Link>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
