import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, Stethoscope, AlertCircle, TrendingUp, 
  Activity, ArrowUpRight, ArrowDownRight, LayoutDashboard,
  Info
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import { adminService } from '../../services';
import { StatCard, LoadingSpinner, PageHeader } from '../../components/UI';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
  AreaChart, Area
} from 'recharts';
import { Link } from 'react-router-dom';

const COLORS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await adminService.getAnalytics();
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="min-h-screen bg-[#0a0f1e]"><Navbar /><div className="pt-32"><LoadingSpinner text="Analyzing system metrics..." /></div></div>;

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Navbar />
      <div className="pt-16">
        <div className="page-container">
          <PageHeader 
            title="Admin Console" 
            subtitle="System-wide health analytics and management"
          />

          {/* Quick Links */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { to: '/admin/symptoms', label: 'Symptoms', icon: Activity, color: 'blue' },
              { to: '/admin/diseases', label: 'Diseases', icon: Stethoscope, color: 'cyan' },
              { to: '/admin/rules', label: 'Expert Rules', icon: TrendingUp, color: 'purple' },
              { to: '/admin/users', label: 'User Mgmt', icon: Users, color: 'green' },
            ].map(link => (
              <Link key={link.to} to={link.to} className="glass-card-hover p-4 flex flex-col items-center justify-center text-center group">
                <div className={`w-10 h-10 rounded-xl bg-${link.color}-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                  <link.icon className={`w-5 h-5 text-${link.color}-400`} />
                </div>
                <span className="text-white font-bold text-xs">{link.label}</span>
              </Link>
            ))}
          </div>

          {/* Main Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard icon={Users} label="Total Users" value={data.overview.total_users} sub="+12% from last week" color="blue" />
            <StatCard icon={Activity} label="Diagnoses" value={data.overview.total_diagnoses} sub="Real-time analysis" color="cyan" />
            <StatCard icon={Stethoscope} label="Diseases" value={data.overview.total_diseases} sub="Database records" color="purple" />
            <StatCard icon={TrendingUp} label="Expert Rules" value="60+" sub="Active rule logic" color="green" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Chart 1: Disease Trends */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="glass-card p-6 lg:col-span-2"
            >
              <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-400" /> Diagnosis Trends (30 Days)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.diagnosis_trend}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff10', borderRadius: '12px' }}
                      itemStyle={{ color: '#3b82f6' }}
                    />
                    <Area type="monotone" dataKey="count" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCount)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Chart 2: Top Diseases */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-cyan-400" /> Common Diagnoses
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.top_diseases}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="count"
                    >
                      {data.top_diseases.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff10', borderRadius: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                {data.top_diseases.slice(0, 3).map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                      <span className="text-xs text-slate-400">{item.name}</span>
                    </div>
                    <span className="text-xs font-bold text-white">{item.count}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* System Log / Recent Events */}
            <div className="glass-card p-6">
              <h3 className="text-white font-bold mb-4">System Alerts</h3>
              <div className="space-y-3">
                {[
                  { msg: 'New diagnosis engine rule added', time: '2 mins ago', type: 'info' },
                  { msg: 'User database backup completed', time: '1 hour ago', type: 'success' },
                  { msg: 'Increased traffic from North Region', time: '3 hours ago', type: 'warning' },
                ].map((log, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl">
                    <Info className="w-4 h-4 text-blue-400 mt-0.5" />
                    <div>
                      <p className="text-slate-300 text-sm">{log.msg}</p>
                      <p className="text-slate-500 text-[10px] uppercase tracking-wider">{log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-6 border-blue-500/10">
              <h3 className="text-white font-bold mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-sm">Server Latency</span>
                  <span className="text-green-400 text-sm font-bold">24ms</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-sm">Success Rate</span>
                  <span className="text-cyan-400 text-sm font-bold">99.8%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-sm">Active Rules</span>
                  <span className="text-purple-400 text-sm font-bold">64</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
