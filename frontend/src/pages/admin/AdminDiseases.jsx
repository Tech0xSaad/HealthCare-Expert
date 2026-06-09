import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Stethoscope, Plus, Search, 
  Edit2, Trash2, Save, Info,
  ChevronLeft, ClipboardList, Thermometer
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { diseaseService } from '../../services';
import { LoadingSpinner, PageHeader, Modal, SeverityBadge } from '../../components/UI';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function AdminDiseases() {
  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDisease, setEditingDisease] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchDiseases = async () => {
    setLoading(true);
    try {
      const res = await diseaseService.getAll({ limit: 500 });
      setDiseases(res.data.data.diseases);
    } catch (err) {
      toast.error('Failed to load diseases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiseases();
  }, []);

  const openAddModal = () => {
    setEditingDisease(null);
    reset({ 
      name: '', description: '', category: '', 
      severity_level: 1, specialist: '',
      recommendations_raw: '', precautions_raw: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (disease) => {
    setEditingDisease(disease);
    setValue('name', disease.name);
    setValue('description', disease.description);
    setValue('category', disease.category);
    setValue('severity_level', disease.severity_level);
    setValue('specialist', disease.specialist);
    setValue('recommendations_raw', (disease.recommendations || []).join('\n'));
    setValue('precautions_raw', (disease.precautions || []).join('\n'));
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      recommendations: data.recommendations_raw.split('\n').filter(r => r.trim()),
      precautions: data.precautions_raw.split('\n').filter(p => p.trim()),
    };
    delete payload.recommendations_raw;
    delete payload.precautions_raw;

    try {
      if (editingDisease) {
        await diseaseService.update(editingDisease.id, payload);
        toast.success('Disease updated');
      } else {
        await diseaseService.create(payload);
        toast.success('Disease created');
      }
      setIsModalOpen(false);
      fetchDiseases();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this disease? This will also delete all associated expert rules.')) return;
    try {
      await diseaseService.delete(id);
      toast.success('Disease deleted');
      fetchDiseases();
    } catch (err) {
      toast.error('Failed to delete disease');
    }
  };

  const filtered = diseases.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.category?.toLowerCase().includes(search.toLowerCase())
  );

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
              title="Manage Diseases" 
              subtitle="Database of medical conditions and expert recommendations"
            />
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search diseases or categories..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <button onClick={openAddModal} className="btn-primary py-2 px-6 flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Add Disease
            </button>
          </div>

          {loading ? (
            <LoadingSpinner text="Accessing medical records..." />
          ) : (
            <div className="glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Disease Name</th>
                      <th>Category</th>
                      <th>Severity</th>
                      <th>Specialist</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(d => (
                      <tr key={d.id}>
                        <td>
                          <div className="font-semibold text-white">{d.name}</div>
                          <div className="text-[10px] text-slate-500 truncate max-w-[200px]">{d.description}</div>
                        </td>
                        <td>
                          <span className="badge-purple text-[10px]">{d.category || 'N/A'}</span>
                        </td>
                        <td>
                          <SeverityBadge level={d.severity_level} />
                        </td>
                        <td>
                          <span className="text-slate-400 text-xs">{d.specialist || 'General'}</span>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <button onClick={() => openEditModal(d)} className="p-2 text-slate-400 hover:text-blue-400 transition-colors">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(d.id)} className="p-2 text-slate-400 hover:text-red-400 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filtered.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                  No diseases found.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal for Add/Edit */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingDisease ? 'Edit Disease Details' : 'Add New Disease'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Disease Name</label>
              <input type="text" className="input-field" {...register('name', { required: true })} />
            </div>
            <div>
              <label className="label">Category</label>
              <input type="text" className="input-field" {...register('category')} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Severity Level (1-5)</label>
              <select className="input-field bg-[#0f172a]" {...register('severity_level')}>
                <option value={1}>1 - Mild</option>
                <option value={2}>2 - Moderate</option>
                <option value={3}>3 - Significant</option>
                <option value={4}>4 - Severe</option>
                <option value={5}>5 - Critical</option>
              </select>
            </div>
            <div>
              <label className="label">Consulting Specialist</label>
              <input type="text" className="input-field" placeholder="E.g. Cardiologist" {...register('specialist')} />
            </div>
          </div>

          <div>
            <label className="label">General Description</label>
            <textarea rows={2} className="input-field resize-none text-sm" {...register('description')} />
          </div>

          <div>
            <label className="label">Recommendations (One per line)</label>
            <textarea rows={3} className="input-field resize-none text-sm" placeholder="E.g. Drink plenty of fluids" {...register('recommendations_raw')} />
          </div>

          <div>
            <label className="label">Precautions (One per line)</label>
            <textarea rows={3} className="input-field resize-none text-sm" placeholder="E.g. Avoid heavy lifting" {...register('precautions_raw')} />
          </div>

          <div className="pt-4 flex gap-3 sticky bottom-0 bg-[#0f172a] py-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> Save Disease
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
