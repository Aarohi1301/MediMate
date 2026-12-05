import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import Navbar, { type Page } from '@/components/Navbar';
import Footer from '@/components/Footer';
import Home from '@/pages/Home';
import CheckRisk from '@/pages/CheckRisk';
import DoctorDashboard from '@/pages/DoctorDashboard';

interface SharedReport {
  score: number;
}

function App() {
  const [page, setPage] = useState<Page>('home');
  const [toast, setToast] = useState<string | null>(null);

  const navigate = (next: Page) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const consultDoctor = (report: SharedReport) => {
    setPage('doctor');
    setToast('Your report has been shared with doctors. A doctor will review your risk profile.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-mint-50 via-white to-lav-50 flex flex-col">
      <Navbar page={page} onNavigate={navigate} />

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] w-[calc(100%-2rem)] max-w-md animate-fade-up">
          <div className="flex items-start gap-3 bg-white border border-emerald-200 shadow-lift rounded-2xl px-5 py-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-600 leading-relaxed flex-1">{toast}</p>
            <button
              onClick={() => setToast(null)}
              className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {page === 'home' && <Home onNavigate={navigate} />}
        {page === 'risk' && <CheckRisk onConsultDoctor={consultDoctor} />}
        {page === 'doctor' && <DoctorDashboard />}
      </main>
      <Footer />
    </div>
  );
}

export default App;
