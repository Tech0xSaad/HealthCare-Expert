import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Heart, Shield, Brain, Activity, ChevronRight, Star,
  CheckCircle, Zap, Users, TrendingUp, ArrowRight, Stethoscope
} from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI Rule Engine', desc: 'Expert system with 60+ medical rules for intelligent disease prediction', color: 'blue' },
  { icon: Shield, title: 'Secure & Private', desc: 'JWT authentication, encrypted data, and row-level security', color: 'cyan' },
  { icon: Activity, title: 'Real-time Analysis', desc: 'Instant symptom analysis with confidence scoring and severity levels', color: 'green' },
  { icon: TrendingUp, title: 'Track Progress', desc: 'Detailed diagnosis history, trends and downloadable PDF reports', color: 'purple' },
];

const stats = [
  { value: '35+', label: 'Symptoms' },
  { value: '12+', label: 'Diseases' },
  { value: '60+', label: 'Expert Rules' },
  { value: '99%', label: 'Uptime' },
];

const diseases = ['Influenza', 'COVID-19', 'Malaria', 'Diabetes', 'Dengue', 'Pneumonia', 'Hypertension', 'Meningitis'];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] overflow-x-hidden">
      {/* ── Nav ─────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-[#0a0f1e]/80 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-sm leading-none block">HealthExpert</span>
              <span className="text-xs text-cyan-400 leading-none">AI System</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm px-4 py-2">Login</Link>
            <Link to="/register" className="btn-primary text-sm px-4 py-2">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-16 animated-bg">
        {/* Background orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 mb-6"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs font-medium text-cyan-400">AI-Powered Healthcare Expert System</span>
            </motion.div>

            <h1 className="text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
              Smart Health
              <br />
              <span className="gradient-text">Diagnosis at</span>
              <br />
              Your Fingertips
            </h1>

            <p className="text-slate-400 text-lg leading-relaxed mb-8 max-w-lg">
              Enter your symptoms and receive instant intelligent disease predictions
              powered by a medical rule-based expert system. Your preliminary healthcare assistant.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <Link to="/register" className="btn-primary flex items-center gap-2 text-base">
                Start Free Analysis <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-secondary flex items-center gap-2 text-base">
                Sign In <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="flex items-center gap-6">
              {[
                { icon: CheckCircle, text: 'No prescription needed' },
                { icon: Shield, text: 'HIPAA-style privacy' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm text-slate-400">{text}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hero Card */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="glass-card p-6 border-blue-500/20 animate-float">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                  <Stethoscope className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">Diagnosis Report</p>
                  <p className="text-slate-500 text-xs">AI Analysis Complete</p>
                </div>
                <span className="ml-auto badge-green">✓ Done</span>
              </div>

              <p className="text-xs text-slate-400 mb-2">Selected Symptoms</p>
              <div className="flex flex-wrap gap-2 mb-5">
                {['Fever', 'Cough', 'Loss of Smell', 'Fatigue'].map(s => (
                  <span key={s} className="px-2 py-1 bg-blue-500/20 border border-blue-500/20 rounded-lg text-xs text-blue-400">{s}</span>
                ))}
              </div>

              <p className="text-xs text-slate-400 mb-3">Top Prediction</p>
              <div className="bg-white/5 rounded-xl p-3 mb-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-white font-semibold text-sm">COVID-19</span>
                  <span className="text-cyan-400 font-bold text-sm">87%</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '87%' }}
                    transition={{ duration: 1.5, delay: 1 }}
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                  />
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-slate-500">Infectious Disease</span>
                  <span className="badge-orange text-xs">Significant</span>
                </div>
              </div>

              <div className="flex gap-2 text-xs text-slate-500">
                <span>Specialist: Infectious Disease Specialist</span>
              </div>
            </div>

            {/* Floating badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1 }}
              className="absolute -top-4 -right-4 glass-card px-3 py-2 border-green-500/20"
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-green-400 font-medium">Live Analysis</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────────── */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(({ value, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl font-black gradient-text">{value}</p>
                <p className="text-slate-400 text-sm mt-1">{label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-black text-white mb-3">Powered by Medical Expertise</h2>
          <p className="text-slate-400 max-w-xl mx-auto">A complete expert system built with modern rule-based AI for accurate preliminary healthcare diagnosis</p>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card-hover p-6"
            >
              <div className={`w-12 h-12 rounded-xl bg-${color}-500/10 border border-${color}-500/20 flex items-center justify-center mb-4`}>
                <Icon className={`w-6 h-6 text-${color}-400`} />
              </div>
              <h3 className="text-white font-bold mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Diseases Ticker ────────────────────────────────────────── */}
      <section className="py-12 bg-white/5 border-y border-white/5 overflow-hidden">
        <div className="flex items-center gap-4 mb-3 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Conditions We Analyze</span>
        </div>
        <div className="flex gap-3 flex-wrap justify-center px-4">
          {diseases.map(d => (
            <span key={d} className="px-3 py-1.5 glass rounded-full text-sm text-slate-300 border border-white/10">{d}</span>
          ))}
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-4xl font-black text-white mb-4">Ready to Check Your Health?</h2>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">Join thousands of users who trust our expert system for preliminary health guidance.</p>
          <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
            Get Started Free <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-8 text-center text-slate-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="w-4 h-4 text-red-400" />
          <span className="text-white font-medium">HealthExpert AI System</span>
        </div>
        <p>© {new Date().getFullYear()} Healthcare Expert System. For educational purposes only. Always consult a doctor.</p>
      </footer>
    </div>
  );
}
