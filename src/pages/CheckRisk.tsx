import { useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2, RotateCcw, Stethoscope } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { calculateRisk, levelForScore, type RiskInput, type RiskResult } from '@/lib/risk';

type Option<T extends string> = { value: T; label: string };

const bpOptions: Option<RiskInput['bp']>[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
];
const sugarOptions = bpOptions as Option<RiskInput['sugar']>[];
const exerciseOptions: Option<RiskInput['exercise']>[] = [
  { value: '0', label: 'Never' },
  { value: '1-3', label: '1-3 / week' },
  { value: '4+', label: '4+ / week' },
];
const dietOptions: Option<RiskInput['diet']>[] = [
  { value: 'home', label: 'Home Food' },
  { value: 'mixed', label: 'Mixed' },
  { value: 'junk', label: 'Junk Food' },
];

const levelStyles = {
  Low: { ring: 'text-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Medium: { ring: 'text-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  High: { ring: 'text-rose-500', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
};

function PillGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-150 ${
            value === o.value
              ? 'bg-teal-500 border-teal-500 text-white shadow-soft'
              : 'bg-white border-slate-200 text-slate-500 hover:border-teal-300 hover:text-teal-700'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

interface CheckRiskProps {
  onConsultDoctor: (report: { score: number }) => void;
}

const emptyForm: RiskInput = {
  name: '',
  age: 30,
  gender: 'male',
  bp: 'normal',
  sugar: 'normal',
  smoking: false,
  sleepHours: 7,
  exercise: '1-3',
  diet: 'home',
  city: '',
};

export default function CheckRisk({ onConsultDoctor }: CheckRiskProps) {
  const [form, setForm] = useState<RiskInput>(emptyForm);
  const [result, setResult] = useState<RiskResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const set = <K extends keyof RiskInput>(key: K, value: RiskInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const calculate = async () => {
    const res = calculateRisk(form);
    setResult(res);
    setSaveError(null);
    setSaving(true);
    const { error } = await supabase.from('risk_assessments').insert({
      age: form.age,
      gender: form.gender,
      bp: form.bp,
      sugar: form.sugar,
      smoking: form.smoking,
      sleep_hours: form.sleepHours,
      exercise: form.exercise,
      diet: form.diet,
      city: form.city,
      score: res.score,
    });
    setSaving(false);
    if (error) setSaveError('Could not save your check-in, but your result is ready below.');
    setTimeout(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const reset = () => {
    setForm(emptyForm);
    setResult(null);
    setSaveError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sliderPct = ((form.sleepHours - 4) / 6) * 100;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {!result ? (
        <div className="animate-fade-up">
          <div className="text-center mb-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">Check My Risk</h1>
            <p className="mt-3 text-slate-500">Answer honestly — your score is calculated with real health logic, instantly.</p>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-3xl shadow-card border border-teal-50 p-6 grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Your name (optional)</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="e.g. Priya"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">City (optional)</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => set('city', e.target.value)}
                  placeholder="e.g. Chennai"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Age: <span className="text-teal-700 font-semibold">{form.age}</span></label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={form.age}
                  onChange={(e) => set('age', Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Gender</label>
                <PillGroup
                  options={[
                    { value: 'male' as const, label: 'Male' },
                    { value: 'female' as const, label: 'Female' },
                  ]}
                  value={form.gender}
                  onChange={(v) => set('gender', v)}
                />
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-card border border-teal-50 p-6 grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Blood Pressure</label>
                <PillGroup options={bpOptions} value={form.bp} onChange={(v) => set('bp', v)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Blood Sugar</label>
                <PillGroup options={sugarOptions} value={form.sugar} onChange={(v) => set('sugar', v)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Do you smoke?</label>
                <PillGroup
                  options={[
                    { value: 'no' as const, label: 'No' },
                    { value: 'yes' as const, label: 'Yes' },
                  ]}
                  value={form.smoking ? 'yes' : 'no'}
                  onChange={(v) => set('smoking', v === 'yes')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Exercise per week</label>
                <PillGroup options={exerciseOptions} value={form.exercise} onChange={(v) => set('exercise', v)} />
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-card border border-teal-50 p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-3">
                  Sleep per night: <span className="text-teal-700 font-semibold">{form.sleepHours} hours</span>
                </label>
                <input
                  type="range"
                  min={4}
                  max={10}
                  step={1}
                  value={form.sleepHours}
                  onChange={(e) => set('sleepHours', Number(e.target.value))}
                  className="w-full"
                  style={{ ['--fill' as string]: `${sliderPct}%` }}
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1.5">
                  <span>4h</span>
                  <span>10h</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Diet</label>
                <PillGroup options={dietOptions} value={form.diet} onChange={(v) => set('diet', v)} />
              </div>
            </div>

            <button
              onClick={calculate}
              className="group w-full inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold text-base px-8 py-4 rounded-2xl shadow-lift hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
            >
              Calculate My Risk
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      ) : (
        <div id="result" className="space-y-5 animate-fade-up">
          <div className="bg-white rounded-3xl shadow-card border border-teal-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">
              {form.name ? `${form.name}'s Result` : 'Your Result'}
            </p>
            <div className="relative w-44 h-44 mx-auto my-6">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#e6f4f2" strokeWidth="10" />
                <circle
                  cx="60" cy="60" r="52" fill="none"
                  className={levelStyles[result.level].ring}
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(result.score / 100) * 326.7} 326.7`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-extrabold ${levelStyles[result.level].ring}`}>{result.score}</span>
                <span className="text-xs text-slate-400 font-medium mt-1">/ 100</span>
              </div>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-sm font-semibold ${levelStyles[result.level].badge}`}>
              {result.level === 'Low' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              {result.level} Risk
            </span>
            {saving && (
              <p className="mt-4 text-xs text-slate-400 flex items-center justify-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving your check-in...
              </p>
            )}
            {saveError && <p className="mt-4 text-xs text-amber-600">{saveError}</p>}
          </div>

          <div className="bg-white rounded-3xl shadow-card border border-teal-50 p-7">
            <h3 className="font-semibold text-slate-800 mb-4">Top 3 Reasons Your Score Increased</h3>
            {result.reasons.length === 0 ? (
              <p className="text-sm text-emerald-600 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> No risk factors found — keep up the healthy lifestyle.
              </p>
            ) : (
              <ul className="space-y-3">
                {result.reasons.map((r, i) => (
                  <li key={r.label} className="flex items-center justify-between bg-teal-50/60 rounded-xl px-4 py-3">
                    <span className="text-sm text-slate-600 font-medium flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-teal-500 text-white text-xs flex items-center justify-center font-bold">{i + 1}</span>
                      {r.label}
                    </span>
                    <span className="text-sm font-bold text-rose-500">+{r.points}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-3xl shadow-card border border-teal-50 p-7">
            <h3 className="font-semibold text-slate-800 mb-4">Your Personalized Recommendations</h3>
            <ul className="space-y-3">
              {result.recommendations.map((rec) => (
                <li key={rec} className="flex gap-3 text-sm text-slate-600 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-3xl shadow-lift p-7 text-center">
            <h3 className="font-semibold text-white mb-2">What to do next</h3>
            <p className="text-sm text-teal-50 mb-5">
              {result.level === 'High'
                ? 'Your score suggests real risk. A doctor consultation is strongly recommended.'
                : 'A quick consultation keeps you ahead of any hidden risks.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => onConsultDoctor({ score: result.score })}
                className="inline-flex items-center gap-2 bg-white text-teal-700 font-semibold px-7 py-3 rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
              >
                <Stethoscope className="w-5 h-5" />
                Consult a Doctor
              </button>
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 bg-teal-700/40 text-white font-medium px-7 py-3 rounded-xl hover:bg-teal-700/60 transition-colors duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                Retake Check
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
