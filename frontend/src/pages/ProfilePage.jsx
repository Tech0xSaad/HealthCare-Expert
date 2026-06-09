import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Mail, Phone, Lock, Save, Camera, 
  Shield, LogOut, ChevronRight, Activity, Clock
} from 'lucide-react';
import Navbar from '../components/Navbar';
import useAuthStore from '../store/authStore';
import { authService } from '../services';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function ProfilePage() {
  const { user, setUser, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      full_name: user?.full_name,
      phone: user?.phone || '',
    }
  });

  const { 
    register: registerPass, 
    handleSubmit: handleSubmitPass, 
    reset: resetPass,
    formState: { errors: passErrors },
    watch
  } = useForm();

  const onUpdateProfile = async (data) => {
    setLoading(true);
    try {
      const res = await authService.updateProfile(data);
      setUser(res.data.data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const onChangePassword = async (data) => {
    setLoading(true);
    try {
      await authService.changePassword(data);
      toast.success('Password changed successfully');
      resetPass();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Personal Info', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'activity', label: 'My Activity', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Navbar />
      <div className="pt-16">
        <div className="page-container max-w-4xl">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-6">
            <span>Dashboard</span> <ChevronRight className="w-3 h-3" /> <span className="text-white">Profile</span>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id 
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
              <div className="pt-4 border-t border-white/5">
                <button 
                  onClick={() => { logout(); toast.success('Logged out'); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="lg:col-span-3 space-y-6">
              <AnimatePresence mode="wait">
                {activeTab === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="glass-card p-8"
                  >
                    <div className="flex items-center gap-6 mb-8">
                      <div className="relative">
                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-blue-500/20">
                          {user?.full_name?.charAt(0).toUpperCase()}
                        </div>
                        <button className="absolute -bottom-2 -right-2 p-2 bg-[#0f172a] border border-white/10 rounded-xl text-blue-400 hover:text-white transition-colors">
                          <Camera className="w-4 h-4" />
                        </button>
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white">{user?.full_name}</h2>
                        <p className="text-slate-400 text-sm flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5" /> {user?.email}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <span className="badge-blue text-[10px] uppercase tracking-wider">{user?.role}</span>
                          <span className="badge-green text-[10px] uppercase tracking-wider">Active</span>
                        </div>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-6">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="label">Full Name</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input 
                              type="text" 
                              className="input-field pl-10" 
                              {...register('full_name', { required: 'Name is required' })}
                            />
                          </div>
                          {errors.full_name && <p className="text-red-400 text-xs mt-1">{errors.full_name.message}</p>}
                        </div>
                        <div>
                          <label className="label">Phone Number</label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input 
                              type="tel" 
                              className="input-field pl-10" 
                              {...register('phone')}
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="label">Email Address</label>
                        <div className="relative opacity-50">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input type="email" value={user?.email} disabled className="input-field pl-10 cursor-not-allowed" />
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1.5">* Email cannot be changed for security reasons</p>
                      </div>

                      <div className="flex justify-end pt-4 border-t border-white/5">
                        <button disabled={loading} className="btn-primary flex items-center gap-2">
                          {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                          Save Changes
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {activeTab === 'security' && (
                  <motion.div
                    key="security"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="glass-card p-8"
                  >
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-white">Security Settings</h2>
                        <p className="text-slate-400 text-sm">Update your password and secure your account</p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmitPass(onChangePassword)} className="space-y-6">
                      <div>
                        <label className="label">Current Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input 
                            type="password" 
                            className="input-field pl-10" 
                            {...registerPass('current_password', { required: 'Current password is required' })}
                          />
                        </div>
                        {passErrors.current_password && <p className="text-red-400 text-xs mt-1">{passErrors.current_password.message}</p>}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="label">New Password</label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input 
                              type="password" 
                              className="input-field pl-10" 
                              {...registerPass('new_password', { 
                                required: 'New password is required',
                                minLength: { value: 6, message: 'Minimum 6 characters' }
                              })}
                            />
                          </div>
                          {passErrors.new_password && <p className="text-red-400 text-xs mt-1">{passErrors.new_password.message}</p>}
                        </div>
                        <div>
                          <label className="label">Confirm New Password</label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input 
                              type="password" 
                              className="input-field pl-10" 
                              {...registerPass('confirm_password', { 
                                required: 'Please confirm password',
                                validate: val => val === watch('new_password') || 'Passwords do not match'
                              })}
                            />
                          </div>
                          {passErrors.confirm_password && <p className="text-red-400 text-xs mt-1">{passErrors.confirm_password.message}</p>}
                        </div>
                      </div>

                      <div className="flex justify-end pt-4 border-t border-white/5">
                        <button disabled={loading} className="btn-primary flex items-center gap-2">
                          {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Shield className="w-4 h-4" />}
                          Update Password
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {activeTab === 'activity' && (
                  <motion.div
                    key="activity"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="glass-card p-8"
                  >
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                        <Activity className="w-5 h-5 text-green-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-white">Login Activity</h2>
                        <p className="text-slate-400 text-sm">Recent sign-in history for your account</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                            <Clock className="w-4 h-4 text-green-400" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">Last Login Session</p>
                            <p className="text-slate-500 text-xs">{new Date(user?.last_login || Date.now()).toLocaleString()}</p>
                          </div>
                        </div>
                        <span className="badge-green text-[10px]">CURRENT SESSION</span>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-white/3 border border-white/5 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                            <Clock className="w-4 h-4 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">Account Created</p>
                            <p className="text-slate-500 text-xs">{new Date(user?.created_at || Date.now()).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Security Tip: Use a strong, unique password and never share your account credentials with anyone. HealthExpert will never ask for your password via email.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
