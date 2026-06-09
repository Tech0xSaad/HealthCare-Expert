import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, Plus, Search, Filter, 
  Edit2, Trash2, X, Save, AlertCircle,
  ChevronLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { symptomService } from '../../services';
import { LoadingSpinner, PageHeader, Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function AdminSymptoms() {
  const [symptoms, setSymptoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSymptom, setEditingSymptom] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchSymptoms = async () => {
    setLoading(true);
    try {
      const res = await symptomService.getAll({ limit: 500 });
      setSymptoms(res.data.data.symptoms);
    } catch (err) {
      toast.error('Failed to load symptoms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSymptoms();
  }, []);

  const openAddModal = () => {
    setEditingSymptom(null);
    reset({ name: '', description: '', category: '', severity_weight: 1.0 });
    setIsModalOpen(true);
  };

  const openEditModal = (symptom) => {
    setEditingSymptom(symptom);
    setValue('name', symptom.name);
    setValue('description', symptom.description);
    setValue('category', symptom.category);
    setValue('severity_weight', symptom.severity_weight);
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editingSymptom) {
        await symptomService.update(editingSymptom.id, data);
        toast.success('Symptom updated');
      } else {
        await symptomService.create(data);
        toast.success('Symptom created');
      }
      setIsModalOpen(false);
      fetchSymptoms();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this symptom? This may affect expert system rules.')) return;
    try {
      await symptomService.delete(id);
      toast.success('Symptom deleted');
      fetchSymptoms();
    } catch (err) {
      toast.error('Failed to delete symptom');
    }
  };

  const filtered = symptoms.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.category?.toLowerCase().includes(search.toLowerCase())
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
              title="Manage Symptoms" 
              subtitle="Add and update symptoms for the diagnosis engine"
            />
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search symptoms or categories..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <button onClick={openAddModal} className="btn-primary py-2 px-6 flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Add Symptom
            </button>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading symptom database..." />
          ) : (
            <div className="glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Weight</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(s => (
                      <tr key={s.id}>
                        <td>
                          <div className="font-semibold text-white">{s.name}</div>
                          <div className="text-[10px] text-slate-500 truncate max-w-[200px]">{s.description}</div>
                        </td>
                        <td>
                          <span className="badge-blue text-[10px]">{s.category || 'Uncategorized'}</span>
                        </td>
                        <td>
                          <span className="text-cyan-400 font-bold">{s.severity_weight}</span>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <button onClick={() => openEditModal(s)} className="p-2 text-slate-400 hover:text-blue-400 transition-colors">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(s.id)} className="p-2 text-slate-400 hover:text-red-400 transition-colors">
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
                  No symptoms found matching your search.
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
        title={editingSymptom ? 'Edit Symptom' : 'Add New Symptom'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Symptom Name</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="E.g. High Fever"
              {...register('name', { required: 'Name is required' })}
            />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="label">Category</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="E.g. General, Respiratory..."
              {...register('category')}
            />
          </div>

          <div>
            <label className="label">Severity Weight (0.1 to 5.0)</label>
            <input 
              type="number" 
              step="0.1"
              className="input-field" 
              {...register('severity_weight', { required: true, min: 0.1, max: 5.0 })}
            />
            <p className="text-[10px] text-slate-500 mt-1">Higher weight means the symptom is more indicative of severe conditions.</p>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea 
              rows={3}
              className="input-field resize-none" 
              placeholder="Brief description of the symptom..."
              {...register('description')}
            />
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> {editingSymptom ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
