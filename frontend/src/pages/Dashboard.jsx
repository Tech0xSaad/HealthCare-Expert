import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Stethoscope, History, FileText, Activity,
  ArrowRight, TrendingUp, Clock, AlertTriangle, Plus
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { StatCard, LoadingSpinner, SkeletonCard, SeverityBadge, EmptyState } from '../components/UI';
import { diagnosisService } from '../services';
import useAuthStore from '../store/authStore';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await diagnosisService.getStats();
        setStats(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Navbar />
      <div className="pt-16">
        <div className="page-container">

          {/* Welcome Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative glass-card border-blue-500/20 p-6 mb-8 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-blue-500/10 to-transparent" />
            <div className="absolute top-4 right-6 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl" />
            <div className="relative">
              <p className="text-cyan-400 text-sm font-medium mb-1">{greeting()}, 👋</p>
              <h1 className="text-2xl font-black text-white">{user?.full_name}</h1>
              <p className="text-slate-400 text-sm mt-1 mb-4">
                {stats?.total_diagnoses > 0
                  ? `You have completed ${stats.total_diagnoses} diagnosis session${stats.total_diagnoses !== 1 ? 's' : ''}.`
                  : "Ready to start your first health analysis?"}
              </p>
              <Link to="/diagnosis" className="btn-primary inline-flex items-center gap-2 text-sm">
                <Stethoscope className="w-4 h-4" /> New Symptom Check <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {loading ? (
              Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
            ) : (
              <>
                <StatCard icon={Activity} label="Total Diagnoses" value={stats?.total_diagnoses || 0} sub="All time" color="blue" delay={0.05} />
                <StatCard icon={Stethoscope} label="This Month" value={stats?.recent_activity?.length || 0} sub="Recent checks" color="cyan" delay={0.1} />
                <StatCard icon={FileText} label="Reports Saved" value={stats?.total_diagnoses || 0} sub="Downloadable" color="green" delay={0.15} />
                <StatCard icon={TrendingUp} label="Health Score" value="—" sub="Coming soon" color="purple" delay={0.2} />
              </>
            )}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h2 className="text-white font-bold mb-4 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-blue-400" /> Quick Actions
              </h2>
              <div className="space-y-3">
                {[
                  { to: '/diagnosis', icon: Plus, label: 'New Diagnosis', desc: 'Analyze your symptoms', color: 'blue' },
                  { to: '/history', icon: History, label: 'View History', desc: 'Past diagnoses', color: 'cyan' },
                  { to: '/profile', icon: FileText, label: 'My Reports', desc: 'Download PDF reports', color: 'green' },
                ].map(({ to, icon: Icon, label, desc, color }) => (
                  <Link key={to} to={to}
                    className={`flex items-center gap-3 p-3 rounded-xl border border-${color}-500/20 bg-${color}-500/5 hover:bg-${color}-500/10 transition-all group`}>
                    <div className={`w-9 h-9 rounded-lg bg-${color}-500/10 flex items-center justify-center`}>
                      <Icon className={`w-4 h-4 text-${color}-400`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium">{label}</p>
                      <p className="text-slate-500 text-xs">{desc}</p>
                    </div>
                    <ArrowRight className={`w-4 h-4 text-${color}-400 opacity-0 group-hover:opacity-100 transition-opacity`} />
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="glass-card p-6 lg:col-span-2"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-bold flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400" /> Recent Activity
                </h2>
                <Link to="/history" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">View all →</Link>
              </div>

              {loading ? (
                <LoadingSpinner size="sm" text="Loading activity..." />
              ) : stats?.recent_activity?.length > 0 ? (
                <div className="space-y-3">
                  {stats.recent_activity.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * i }}
                      className="flex items-center gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                        <Stethoscope className="w-4 h-4 text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">
                          {item.diseases?.name || 'Unknown Condition'}
                        </p>
                        <p className="text-slate-500 text-xs">
                          {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-cyan-400 text-sm font-bold">{item.top_confidence}%</span>
                        {item.diseases?.severity_level && <SeverityBadge level={item.diseases.severity_level} />}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Activity}
                  title="No Diagnoses Yet"
                  description="Start your first symptom analysis to see your health history here"
                  action={
                    <Link to="/diagnosis" className="btn-primary text-sm">
                      Start Analysis
                    </Link>
                  }
                />
              )}
            </motion.div>
          </div>

          {/* Health Alert Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 p-4 border border-yellow-500/20 bg-yellow-500/5 rounded-xl flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-400 font-medium text-sm">Medical Disclaimer</p>
              <p className="text-slate-400 text-xs mt-0.5">
                This system provides preliminary guidance only. It is NOT a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.
              </p>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
