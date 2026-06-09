import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Stethoscope, ChevronRight, AlertTriangle, Download, 
  Share2, ArrowLeft, CheckCircle2, ShieldAlert,
  Info, ExternalLink, UserCircle
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { diagnosisService } from '../services';
import { LoadingSpinner, ConfidenceBar, SeverityBadge, PageHeader } from '../components/UI';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export default function DiagnosisResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      // If id is 'preview', we get it from session storage (unsaved diagnosis)
      if (id === 'preview') {
        const stored = sessionStorage.getItem('diagnosis_result');
        if (stored) {
          setResult(JSON.parse(stored));
          setLoading(false);
          return;
        }
        navigate('/diagnosis');
        return;
      }

      try {
        const res = await diagnosisService.getOne(id);
        setResult(res.data.data);
      } catch (err) {
        toast.error('Failed to load diagnosis result');
        navigate('/history');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id, navigate]);

  const downloadPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    const primaryPrediction = result.predictions[0];

    // Header
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235);
    doc.text('HealthExpert AI Diagnosis Report', 20, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Report ID: ${result.id || 'PREVIEW'}`, 20, 28);
    doc.text(`Date: ${new Date(result.analyzed_at || result.created_at).toLocaleString()}`, 20, 33);

    // Section: Prediction
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text('Top Prediction', 20, 45);
    doc.setFontSize(12);
    doc.text(`Condition: ${primaryPrediction.disease.name}`, 20, 52);
    doc.text(`Confidence: ${primaryPrediction.confidence}%`, 20, 58);
    doc.text(`Category: ${primaryPrediction.disease.category}`, 20, 64);

    // Section: Symptoms
    doc.setFontSize(16);
    doc.text('Matched Symptoms', 20, 75);
    doc.setFontSize(12);
    doc.text(primaryPrediction.matched_symptoms.join(', '), 20, 82, { maxWidth: 170 });

    // Section: Recommendations
    doc.setFontSize(16);
    doc.text('Recommendations & Precautions', 20, 100);
    doc.setFontSize(11);
    const recs = [...(primaryPrediction.disease.recommendations || []), ...(primaryPrediction.disease.precautions || [])];
    doc.text(recs.map(r => `• ${r}`).join('\n'), 20, 107, { maxWidth: 170 });

    // Footer
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text('Disclaimer: This is an AI-generated report for educational purposes only. Please consult a doctor.', 20, 280);

    doc.save(`HealthExpert_Report_${id}.pdf`);
    toast.success('Report downloaded successfully');
  };

  if (loading) return <div className="min-h-screen bg-[#0a0f1e]"><Navbar /><div className="pt-32"><LoadingSpinner text="Generating your medical report..." /></div></div>;

  if (!result || !result.predictions?.length) {
    return (
      <div className="min-h-screen bg-[#0a0f1e]">
        <Navbar />
        <div className="pt-32 page-container text-center">
          <div className="w-20 h-20 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-yellow-500/20">
            <ShieldAlert className="w-10 h-10 text-yellow-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">No Clear Match Found</h1>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            Our expert system couldn't confidently identify a condition based on your symptoms. 
            This could be due to complex or uncommon symptoms.
          </p>
          <Link to="/diagnosis" className="btn-primary inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Try Again with More Symptoms
          </Link>
        </div>
      </div>
    );
  }

  const topPrediction = result.predictions[0];

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Navbar />
      <div className="pt-16">
        <div className="page-container">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-6">
            <Link to="/dashboard" className="hover:text-blue-400">Dashboard</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/diagnosis" className="hover:text-blue-400">Diagnosis</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white">Result</span>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left: Main Result */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-8 border-blue-500/30 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <Stethoscope className="w-32 h-32 text-blue-400" />
                </div>

                <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
                  <div>
                    <span className="badge-blue mb-3">Top AI Prediction</span>
                    <h1 className="text-4xl font-black text-white mb-2">{topPrediction.disease.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 text-slate-400 text-sm">
                      <span className="flex items-center gap-1.5"><Info className="w-4 h-4 text-cyan-400" /> {topPrediction.disease.category}</span>
                      <span className="flex items-center gap-1.5"><UserCircle className="w-4 h-4 text-blue-400" /> {topPrediction.disease.specialist}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-black text-blue-400 mb-1">{topPrediction.confidence}%</div>
                    <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Confidence Level</p>
                  </div>
                </div>

                <div className="mb-8">
                  <ConfidenceBar value={topPrediction.confidence} showLabel={false} />
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-400" /> Matched Symptoms
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {topPrediction.matched_symptoms.map(s => (
                        <span key={s} className="px-2.5 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-orange-400" /> Severity Level
                    </h3>
                    <SeverityBadge level={topPrediction.disease.severity_level} />
                    <p className="text-slate-500 text-xs mt-3 leading-relaxed">
                      Based on our rules, this condition is classified as {topPrediction.disease.severity_level >= 3 ? 'high' : 'moderate'} priority.
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Description & Recommendations */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid md:grid-cols-2 gap-6"
              >
                <div className="glass-card p-6">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-400" /> About this Condition
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {topPrediction.disease.description}
                  </p>
                </div>

                <div className="glass-card p-6 border-cyan-500/20">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-cyan-400" /> Recommendations
                  </h3>
                  <ul className="space-y-3">
                    {(topPrediction.disease.recommendations || []).map((r, i) => (
                      <li key={i} className="flex items-start gap-3 text-slate-300 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>

              {/* Precautions */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-6 border-yellow-500/20"
              >
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" /> Critical Precautions
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {(topPrediction.disease.precautions || []).map((p, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-yellow-500/5 rounded-xl border border-yellow-500/10 text-yellow-200/80 text-sm">
                      <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                      {p}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right: Sidebar / Actions */}
            <div className="space-y-6">
              {/* Actions Card */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-6 sticky top-24"
              >
                <h3 className="text-white font-bold mb-4">Actions</h3>
                <div className="space-y-3">
                  <button onClick={downloadPDF} className="btn-primary w-full flex items-center justify-center gap-2">
                    <Download className="w-4 h-4" /> Download Report
                  </button>
                  <button className="btn-secondary w-full flex items-center justify-center gap-2">
                    <Share2 className="w-4 h-4" /> Share Results
                  </button>
                  <Link to="/diagnosis" className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-white text-sm py-2 transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Start New Diagnosis
                  </Link>
                </div>

                <div className="mt-8 pt-8 border-t border-white/5">
                  <h4 className="text-white text-sm font-bold mb-3">Other Possibilities</h4>
                  <div className="space-y-4">
                    {result.predictions.slice(1).map((p, i) => (
                      <div key={i} className="group">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-slate-300 text-sm font-medium">{p.disease.name}</span>
                          <span className="text-blue-400 text-xs font-bold">{p.confidence}%</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500/40 rounded-full" 
                            style={{ width: `${p.confidence}%` }}
                          />
                        </div>
                      </div>
                    ))}
                    {result.predictions.length === 1 && (
                      <p className="text-slate-500 text-xs italic">No other significant matches found.</p>
                    )}
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="mt-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center gap-2 mb-2 text-red-400 font-bold text-xs uppercase">
                    <ShieldAlert className="w-3.5 h-3.5" /> Medical Disclaimer
                  </div>
                  <p className="text-slate-400 text-[10px] leading-relaxed">
                    This AI-generated analysis is for informational purposes only. It does not constitute medical advice. If you are experiencing an emergency, please call your local emergency services immediately.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
