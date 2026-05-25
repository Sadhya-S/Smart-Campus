import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineDownload, HiOutlineBadgeCheck, HiOutlineQrcode, HiOutlineCalendar } from 'react-icons/hi';

const API = (() => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return url.endsWith('/api') ? url : `${url}/api`;
})();
const token = () => localStorage.getItem('token');

const generateCertificatePDF = (cert) => {
  const { jsPDF } = window.jspdf || {};
  // Fallback: open print dialog with styled HTML
  const content = `
    <html>
    <head>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Roboto&display=swap');
        body { margin: 0; background: #0a0a0f; display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: 'Roboto', sans-serif; }
        .cert { width: 860px; min-height: 560px; background: linear-gradient(135deg, #11111a 0%, #1a1a2e 100%); border: 2px solid #6366f1; border-radius: 24px; padding: 60px; text-align: center; color: white; box-shadow: 0 0 60px rgba(99,102,241,0.2); }
        h1 { font-family: 'Cinzel', serif; font-size: 42px; background: linear-gradient(to right, #6366f1, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin: 0 0 8px; }
        .sub { color: #64748b; font-size: 13px; letter-spacing: 4px; text-transform: uppercase; }
        .name { font-size: 36px; font-weight: 700; margin: 32px 0 8px; }
        .event { font-size: 20px; color: #a5b4fc; margin: 8px 0 32px; }
        .divider { width: 120px; height: 2px; background: linear-gradient(to right, #6366f1, #8b5cf6); margin: 0 auto 32px; }
        .code { font-size: 11px; color: #475569; margin-top: 32px; letter-spacing: 2px; }
      </style>
    </head>
    <body>
      <div class="cert">
        <p class="sub">Certificate of Participation</p>
        <h1>Smart Campus</h1>
        <p class="sub" style="margin-top:4px">This is to certify that</p>
        <p class="name">${cert.student?.name || 'Student'}</p>
        <div class="divider"></div>
        <p class="event">Participated in <strong>${cert.event?.title || cert.title}</strong></p>
        <p style="color:#64748b;font-size:13px">${cert.event?.date ? new Date(cert.event.date).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' }) : ''}</p>
        <p class="code">Verification Code: ${cert.verificationCode}</p>
      </div>
    </body>
    </html>`;
  const w = window.open('', '_blank');
  w.document.write(content);
  w.document.close();
  setTimeout(() => w.print(), 800);
};

const Certificates = () => {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/certificates/my`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json())
      .then(data => setCerts(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white">My Certificates</h1>
        <p className="text-slate-400">Download and share your achievement certificates.</p>
      </div>

      {certs.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <div className="text-6xl mb-4">🏆</div>
          <p className="text-xl font-bold text-white mb-2">No Certificates Yet</p>
          <p className="text-slate-500">Attend events and participate in clubs to earn certificates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certs.map((cert, i) => (
            <motion.div key={cert._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass-card overflow-hidden group">
              {/* Certificate Preview */}
              <div className="h-44 bg-gradient-to-br from-primary/10 to-secondary/10 border-b border-white/5 flex flex-col items-center justify-center gap-2 relative">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.1),transparent_70%)]"></div>
                <div className="text-4xl">🏆</div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Certificate of Participation</p>
                <p className="text-xl font-bold text-white text-center px-6">{cert.title || cert.event?.title}</p>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <HiOutlineCalendar />
                      <span>{new Date(cert.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <HiOutlineQrcode />
                      <span className="font-mono">{cert.verificationCode}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-bold">
                    <HiOutlineBadgeCheck /> Verified
                  </div>
                </div>

                <button onClick={() => generateCertificatePDF(cert)}
                  className="w-full py-3 rounded-xl bg-primary/10 border border-primary/20 text-primary font-bold text-sm hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2">
                  <HiOutlineDownload /> Download Certificate
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Certificates;
