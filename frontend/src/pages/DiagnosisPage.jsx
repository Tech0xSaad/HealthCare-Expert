import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Stethoscope, ChevronRight, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import { symptomService, diagnosisService } from '../services';
import toast from 'react-hot-toast';

export default function DiagnosisPage() {
  const [symptoms, setSymptoms] = useState([]);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [step, setStep] = useState(0);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [symRes, catRes] = await Promise.all([
          symptomService.getAll({ limit: 200 }),
          symptomService.getCategories(),
        ]);
        setSymptoms(symRes.data.data.symptoms);
        setCategories(['All', ...(catRes.data.data.categories || [])]);
      } catch (err) {
        toast.error('Failed to load symptoms');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = symptoms.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || s.category === category;
    return matchSearch && matchCat;
  });

  const toggleSymptom = (symptom) => {
    setSelected(prev =>
      prev.find(s => s.id === symptom.id)
        ? prev.filter(s => s.id !== symptom.id)
        : [...prev, symptom]
    );
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await diagnosisService.analyze({
        symptom_ids: selected.map(s => s.id),
        additional_info: additionalInfo,
      });
      sessionStorage.setItem('diagnosis_result', JSON.stringify(res.data.data));
      const id = res.data.data.diagnosis_id || 'preview';
      navigate(`/diagnosis/result/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Navbar />
      <div className="pt-16">
        <div className="page-container">
          <div className="mb-8">
            <h1 className="section-title flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-blue-400" /> Symptom Checker
            </h1>
            <p className="section-subtitle">Select symptoms for an AI-powered disease prediction</p>
            {/* Step Indicator */}
            <div className="flex items-center gap-2 mt-4">
              {['Select Symptoms', 'Additional Info', 'Analyze'].map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    i <= step ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-500'
                  }`}>{i < step ? '✓' : i + 1}</div>
                  <span className={`text-sm hidden sm:block ${i === step ? 'text-white font-medium' : 'text-slate-500'}`}>{s}</span>
                  {i < 2 && <div className={`h-px w-6 ${i < step ? 'bg-blue-500' : 'bg-white/10'}`} />}
                </div>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 glass-card p-6">
                    <div className="flex flex-col sm:flex-row gap-3 mb-5">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input type="text" placeholder="Search symptoms..." value={search}
                          onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
                      </div>
                      <select value={category} onChange={e => setCategory(e.target.value)}
                        className="input-field sm:w-44 bg-[#0f172a]">
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    {loading ? (
                      <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-blue-400 animate-spin" /></div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-96 overflow-y-auto pr-1">
                        {filtered.map(symptom => {
                          const isSel = selected.find(s => s.id === symptom.id);
                          return (
                            <motion.button key={symptom.id} onClick={() => toggleSymptom(symptom)}
                              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                              className={`p-3 rounded-xl text-left text-sm transition-all border ${
                                isSel ? 'bg-blue-500/20 border-blue-500/50 text-blue-300'
                                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'}`}>
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-medium truncate">{symptom.name}</span>
                                {isSel && <CheckCircle className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
                              </div>
                              {symptom.category && <span className="text-xs text-slate-500 mt-0.5 block">{symptom.category}</span>}
                            </motion.button>
                          );
                        })}
                        {filtered.length === 0 && (
                          <div className="col-span-3 text-center py-8 text-slate-500 text-sm">No symptoms match "{search}"</div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="glass-card p-6 flex flex-col">
                    <h3 className="text-white font-semibold mb-3 flex items-center justify-between">
                      Selected <span className="badge-blue">{selected.length}</span>
                    </h3>
                    <div className="flex-1 min-h-[180px]">
                      {selected.length === 0 ? (
                        <p className="text-slate-500 text-sm text-center py-8">Click symptoms to add them</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {selected.map(s => (
                            <motion.span key={s.id} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-500/20 border border-blue-500/30 rounded-lg text-xs text-blue-300">
                              {s.name}
                              <button onClick={() => toggleSymptom(s)} className="text-blue-400 hover:text-red-400 transition-colors">
                                <X className="w-3 h-3" />
                              </button>
                            </motion.span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
                      {selected.length > 0 && (
                        <button onClick={() => setSelected([])} className="btn-danger w-full text-sm py-2">Clear All</button>
                      )}
                      <button
                        onClick={() => { if (!selected.length) return toast.error('Select at least one symptom'); setStep(1); }}
                        className="btn-primary w-full flex items-center justify-center gap-2" disabled={!selected.length}>
                        Continue <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="max-w-2xl mx-auto glass-card p-8">
                  <h2 className="text-xl font-bold text-white mb-1">Additional Information</h2>
                  <p className="text-slate-400 text-sm mb-6">Add any extra context to improve prediction accuracy (optional)</p>
                  <div className="mb-5">
                    <label className="label">Your Symptoms ({selected.length})</label>
                    <div className="flex flex-wrap gap-2 p-3 bg-white/5 rounded-xl">
                      {selected.map(s => (
                        <span key={s.id} className="px-2 py-1 bg-blue-500/20 border border-blue-500/20 rounded-lg text-xs text-blue-300">{s.name}</span>
                      ))}
                    </div>
                  </div>
                  <div className="mb-5">
                    <label className="label">Additional Notes</label>
                    <textarea rows={4} placeholder="E.g.: Symptoms started 3 days ago, fever is 39°C, I have diabetes history..."
                      value={additionalInfo} onChange={e => setAdditionalInfo(e.target.value)} className="input-field resize-none" />
                  </div>
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl mb-6 flex gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-400">For <strong className="text-yellow-400">educational purposes only</strong>. Always consult a qualified physician.</p>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setStep(0)} className="btn-secondary flex-1">← Back</button>
                    <button onClick={() => setStep(2)} className="btn-primary flex-1 flex items-center justify-center gap-2">
                      Continue <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="max-w-2xl mx-auto glass-card p-8 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
                    <Stethoscope className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-black text-white mb-2">Ready to Analyze</h2>
                  <p className="text-slate-400 mb-6">Analyzing {selected.length} symptom{selected.length !== 1 ? 's' : ''} using 60+ expert medical rules</p>
                  <div className="flex flex-wrap gap-2 justify-center mb-8">
                    {selected.map(s => (
                      <span key={s.id} className="px-3 py-1 bg-blue-500/20 border border-blue-500/20 rounded-full text-sm text-blue-300">{s.name}</span>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
                    <button onClick={handleAnalyze} disabled={analyzing} className="btn-primary flex-1 flex items-center justify-center gap-2">
                      {analyzing ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : <><Stethoscope className="w-4 h-4" /> Run Diagnosis</>}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
