import { useState } from 'react';
import { HiOutlineBadgeCheck, HiOutlineXCircle, HiOutlineSearch, HiOutlineCalendar, HiOutlineUser, HiOutlineTag } from 'react-icons/hi';
import { motion, AnimatePresence } from 'framer-motion';

const API = (() => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return url.endsWith('/api') ? url : `${url}/api`;
})();

const VerifyCertificate = () => {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`${API}/certificates/verify/${code.trim()}`);
      const data = await res.json();

      if (res.ok) {
        setResult(data.certificate);
      } else {
        setError(data.message || 'Invalid verification code');
      }
    } catch (err) {
      setError('Connection failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 bg-[#0a0a0f] relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full -z-10"></div>

      <div className="w-full max-w-xl space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black text-white tracking-tight">Verify Achievement</h1>
          <p className="text-slate-400">Validate Smart Campus certificates using the unique verification code.</p>
        </div>

        <form onSubmit={handleVerify} className="relative">
          <input 
            type="text" 
            placeholder="Enter Verification Code (e.g. 5A7B...)"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 pr-16 text-white text-lg focus:border-primary outline-none transition-all placeholder:text-slate-600"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          <button 
            type="submit"
            disabled={loading}
            className="absolute right-3 top-3 bottom-3 aspect-square bg-primary text-white rounded-xl flex items-center justify-center hover:bg-primary/80 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <HiOutlineSearch className="text-xl" />
            )}
          </button>
        </form>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center gap-3"
            >
              <HiOutlineXCircle className="text-xl" />
              <p className="font-medium">{error}</p>
            </motion.div>
          )}

          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="glass-card p-8 border-emerald-500/30 bg-emerald-500/5 space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-500">
                  <HiOutlineBadgeCheck className="text-3xl" />
                  <span className="font-bold uppercase tracking-widest text-sm">Verified Authentic</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">{result.verificationCode}</span>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-1 block">Recipient</label>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {result.student?.name?.[0]}
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white">{result.student?.name}</p>
                      <p className="text-xs text-slate-500">{result.student?.email}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-1 block">Achievement</label>
                    <p className="text-white font-bold">{result.title}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-1 block">Issued On</label>
                    <p className="text-white font-bold">{new Date(result.issuedAt).toLocaleDateString('en-US', { day:'numeric', month:'long', year:'numeric' })}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <HiOutlineTag />
                    <span>Issued by <strong>Smart Campus Administration</strong></span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default VerifyCertificate;
