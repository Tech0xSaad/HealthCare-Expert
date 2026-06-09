import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, Plus, Search, 
  Trash2, Save, Info,
  ChevronLeft, AlertCircle, Database,
  Stethoscope, Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { adminService, symptomService, diseaseService } from '../../services';
import { LoadingSpinner, PageHeader, Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function AdminRules() {
  const [rules, setRules] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rulesRes, symRes, disRes] = await Promise.all([
        adminService.getRules(),
        symptomService.getAll({ limit: 500 }),
        diseaseService.getAll({ limit: 500 })
      ]);
      setRules(rulesRes.data.data.rules);
      setSymptoms(symRes.data.data.symptoms);
      setDiseases(disRes.data.data.diseases);
    } catch (err) {
      toast.error('Failed to load rules database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (data) => {
    try {
      await adminService.createRule(data);
      toast.success('Expert rule added');
      setIsModalOpen(false);
      reset();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add rule');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this diagnosis rule?')) return;
    try {
      await adminService.deleteRule(id);
      toast.success('Rule removed');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete rule');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Navbar />
      <div className="pt-16">
        <div className="page-container">
          <div className="flex items-center gap-4 mb-6">
            <Link to="/admin" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-slate-400">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <PageHeader 
              title="Expert System Rules" 
              subtitle="Define IF-THEN logic for disease prediction engine"
            />
          </div>

          <div className="flex justify-end mb-8">
            <button onClick={() => setIsModalOpen(true)} className="btn-primary py-2 px-6 flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Create New Rule
            </button>
          </div>

          {loading ? (
            <LoadingSpinner text="Compiling knowledge base..." />
          ) : (
            <div className="glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Disease (THEN)</th>
                      <th>Symptom (IF)</th>
                      <th>Weight</th>
                      <th>Required?</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rules.map(rule => (
                      <tr key={rule.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <Stethoscope className="w-3.5 h-3.5 text-blue-400" />
                            <span className="font-semibold text-white">{rule.diseases?.name}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Activity className="w-3.5 h-3.5 text-cyan-400" />
                            <span className="text-slate-300">{rule.symptoms?.name}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500" style={{ width: `${(rule.weight / 5) * 100}%` }} />
                            </div>
                            <span className="text-blue-400 font-bold text-xs">{rule.weight}</span>
                          </div>
                        </td>
                        <td>
                          {rule.is_required ? (
                            <span className="badge-red text-[10px]">REQUIRED</span>
                          ) : (
                            <span className="badge text-slate-500 bg-slate-500/10 text-[10px]">OPTIONAL</span>
                          )}
                        </td>
                        <td>
                          <button onClick={() => handleDelete(rule.id)} className="p-2 text-slate-400 hover:text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rules.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                  The knowledge base is currently empty.
                </div>
              )}
            </div>
          )}

          {/* Explanation Panel */}
          <div className="mt-8 p-6 glass-card border-blue-500/10 bg-blue-500/5">
            <h4 className="text-white font-bold mb-3 flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-400" /> How Rules Work
            </h4>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <p className="text-white text-xs font-bold mb-1">IF Condition</p>
                <p className="text-slate-400 text-[11px] leading-relaxed">When a user selects a symptom, the engine checks all rules associated with that symptom.</p>
              </div>
              <div>
                <p className="text-white text-xs font-bold mb-1">Weighting (1-5)</p>
                <p className="text-slate-400 text-[11px] leading-relaxed">Higher weights increase the confidence score of the associated disease when the symptom is present.</p>
              </div>
              <div>
                <p className="text-white text-xs font-bold mb-1">Required Flag</p>
                <p className="text-slate-400 text-[11px] leading-relaxed">If a rule is marked 'Required', the disease will NEVER be predicted unless that specific symptom is selected.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for New Rule */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create Expert Rule"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Target Disease (THEN)</label>
            <select className="input-field bg-[#0f172a]" {...register('disease_id', { required: true })}>
              <option value="">Select Disease</option>
              {diseases.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Indicator Symptom (IF)</label>
            <select className="input-field bg-[#0f172a]" {...register('symptom_id', { required: true })}>
              <option value="">Select Symptom</option>
              {symptoms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Weight (0.1 - 5.0)</label>
              <input type="number" step="0.1" defaultValue={1.0} className="input-field" {...register('weight', { required: true, min: 0.1, max: 5.0 })} />
            </div>
            <div className="flex flex-col justify-end pb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 accent-blue-500 bg-white/10 border-white/20 rounded" {...register('is_required')} />
                <span className="text-slate-300 text-sm">Mark as Required</span>
              </label>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> Add to Engine
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
