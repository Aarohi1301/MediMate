import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Search, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { calculateRisk, levelForScore, type RiskInput } from '@/lib/risk';

interface PatientRow {
  id: string;
  name: string;
  age: number;
  gender: string;
  bp: string;
  sugar: string;
  smoking: boolean;
  sleep_hours: number;
  exercise: string;
  diet: string;
  city: string;
  score: number;
}

const levelStyles = {
  Low: {
    bar: 'bg-emerald-400',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    text: 'text-emerald-500',
  },
  Medium: {
    bar: 'bg-amber-400',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    text: 'text-amber-500',
  },
  High: {
    bar: 'bg-rose-400',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
    text: 'text-rose-500',
  },
};

function toInput(p: PatientRow): RiskInput {
  return {
    name: p.name,
    age: p.age,
    gender: p.gender as RiskInput['gender'],
    bp: p.bp as RiskInput['bp'],
    sugar: p.sugar as RiskInput['sugar'],
    smoking: p.smoking,
    sleepHours: Number(p.sleep_hours),
    exercise: p.exercise as RiskInput['exercise'],
    diet: p.diet as RiskInput['diet'],
    city: p.city,
  };
}

const prettify: Record<string, string> = {
  'high blood pressure': 'High BP',
  'high blood sugar': 'High blood sugar',
  smoking: 'Smoking',
  'less than 6 hours of sleep': 'Sleeps under 6 hours',
  'no exercise per week': 'No exercise',
  'age above 50': 'Age above 50',
  'junk food diet': 'Junk food diet',
};

export default function DoctorDashboard() {
  const [patients, setPatients] = useState<PatientRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('patients')
      .select('*')
      .order('score', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError('Could not load patients. Please try again.');
        else setPatients(data ?? []);
      });
  }, []);

  const filtered = useMemo(() => {
    if (!patients) return [];
    const q = query.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q));
  }, [patients, query]);

  const highCount = patients?.filter((p) => p.score > 70).length ?? 0;
  const reportPatient = patients?.find((p) => p.id === reportId) ?? null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 animate-fade-up">
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">Doctor Dashboard</h1>
        <p className="mt-2 text-slate-500 flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          Live Patient Risk {patients ? `— ${patients.length} patients, ${highCount} high risk` : ''}
        </p>
      </div>

      <div className="relative max-w-md mx-auto mb-8">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or city..."
          className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white border border-teal-100 shadow-soft text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {error && (
        <p className="text-center text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-2xl py-4 px-6 max-w-md mx-auto">{error}</p>
      )}

      {!patients && !error && (
        <div className="flex items-center justify-center gap-2 py-16 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading patients...
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((p, i) => {
          const level = p.score > 70 ? 'High' : p.score > 40 ? 'Medium' : 'Low';
          const styles = levelStyles[level];
          return (
            <div
              key={p.id}
              className="bg-white rounded-3xl shadow-card border border-teal-50 p-6 hover:shadow-lift transition-all duration-300 animate-fade-up"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-100 to-mint-100 text-teal-700 font-bold flex items-center justify-center text-lg">
                    {p.name.charAt(0)}
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-800">{p.name}</h3>
                    <p className="text-xs text-slate-400">{p.age} yrs · {p.city}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-2xl font-extrabold ${styles.bar.replace('bg-', 'text-')}`}>{p.score}</span>
                  <span className="text-[10px] text-slate-400 block -mt-1">risk score</span>
                </div>
              </div>

              <div className="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className={`h-full rounded-full ${styles.bar} transition-all duration-700`} style={{ width: `${p.score}%` }} />
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${styles.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
                  {level} Risk
                </span>
                {p.score > 70 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-bold shadow-soft animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Red Flag
                  </span>
                )}
              </div>

              <button
                onClick={() => setReportId(p.id)}
                className="mt-5 w-full py-2.5 rounded-xl border border-teal-200 text-teal-700 text-sm font-semibold hover:bg-teal-50 transition-colors duration-150"
              >
                View Report
              </button>
            </div>
          );
        })}
      </div>

      {patients && filtered.length === 0 && (
        <p className="text-center text-slate-400 py-10">No patients match "{query}".</p>
      )}

      {reportPatient && (
        <ReportModal patient={reportPatient} onClose={() => setReportId(null)} />
      )}
    </div>
  );
}

function ReportModal({ patient, onClose }: { patient: PatientRow; onClose: () => void }) {
  const result = calculateRisk(toInput(patient));
  const level = levelForScore(patient.score);
  const styles = levelStyles[level];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-lift border border-teal-50 w-full max-w-lg max-h-[85vh] overflow-y-auto animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-teal-50 px-7 py-5 flex items-center justify-between rounded-t-3xl">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-100 to-mint-100 text-teal-700 font-bold flex items-center justify-center">
              {patient.name.charAt(0)}
            </span>
            <div>
              <h3 className="font-semibold text-slate-800">{patient.name}'s Report</h3>
              <p className="text-xs text-slate-400">{patient.age} yrs · {patient.city}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-7 py-6 space-y-6">
          <div className="text-center">
            <div className="relative w-32 h-32 mx-auto">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#e6f4f2" strokeWidth="10" />
                <circle
                  cx="60" cy="60" r="52" fill="none"
                  className={styles.text}
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(patient.score / 100) * 326.7} 326.7`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-4xl font-extrabold ${styles.text}`}>{patient.score}</span>
                <span className="text-xs text-slate-400 font-medium mt-1">/ 100</span>
              </div>
            </div>
            <span className={`mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-sm font-semibold ${styles.badge}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
              {level} Risk
            </span>
          </div>

          <div>
            <h4 className="font-semibold text-slate-800 mb-3">Risk Factors</h4>
            {result.reasons.length === 0 ? (
              <p className="text-sm text-emerald-600 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> No significant risk factors. All clear.
              </p>
            ) : (
              <ul className="space-y-2">
                {result.reasons.map((r, i) => (
                  <li key={r.label} className="flex items-center justify-between bg-teal-50/60 rounded-xl px-3 py-2 text-sm">
                    <span className="text-slate-600 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-teal-500 text-white text-xs flex items-center justify-center font-bold">{i + 1}</span>
                      {prettify[r.label.toLowerCase()] || r.label}
                    </span>
                    <span className="font-bold text-rose-500">+{r.points}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h4 className="font-semibold text-slate-800 mb-3">Recommendations</h4>
            <ul className="space-y-2.5">
              {result.recommendations.map((rec) => (
                <li key={rec} className="flex gap-2.5 text-sm text-slate-600 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
}
