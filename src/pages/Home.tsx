import { ArrowRight, HeartPulse, Salad, ShieldCheck, Stethoscope } from 'lucide-react';
import type { Page } from '@/components/Navbar';

const features = [
  {
    icon: HeartPulse,
    title: 'Early Risk Score',
    desc: 'Answer 9 quick questions and get a science-backed risk score for diabetes, hypertension and heart disease — in seconds.',
    accent: 'from-rose-100 to-orange-50 text-rose-500',
  },
  {
    icon: Salad,
    title: 'Personalized Prevention',
    desc: 'Get practical, personal recommendations on sleep, diet and exercise — based on what actually raised your score.',
    accent: 'from-emerald-100 to-teal-50 text-emerald-600',
  },
  {
    icon: Stethoscope,
    title: 'Doctor Connected',
    desc: 'Share your report with doctors who monitor live patient risk and follow up before problems become serious.',
    accent: 'from-violet-100 to-fuchsia-50 text-violet-500',
  },
];

export default function Home({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-teal-200/40 rounded-full blur-3xl animate-blob" />
        <div className="absolute top-40 -right-24 w-96 h-96 bg-violet-200/40 rounded-full blur-3xl animate-blob" style={{ animationDelay: '-4s' }} />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur border border-teal-200/70 rounded-full px-4 py-1.5 text-sm text-teal-700 font-medium shadow-soft animate-fade-up">
            <ShieldCheck className="w-4 h-4" />
            Prevention starts before symptoms
          </div>
          <h1 className="mt-6 text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-800 leading-[1.15] animate-fade-up" style={{ animationDelay: '0.05s' }}>
            Your Health,{' '}
            <span className="bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-600 bg-clip-text text-transparent">
              Connected.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-base sm:text-lg text-slate-500 leading-relaxed animate-fade-up" style={{ animationDelay: '0.1s' }}>
            MediMate detects your early risk for chronic diseases like Diabetes, Hypertension &amp; Heart issues — before they become serious.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <button
              onClick={() => onNavigate('risk')}
              className="group inline-flex items-center gap-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold px-8 py-4 rounded-2xl shadow-lift hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 text-base"
            >
              Check My Risk Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('doctor')}
              className="inline-flex items-center gap-2 bg-white text-slate-600 font-medium px-8 py-4 rounded-2xl border border-teal-100 hover:border-teal-300 hover:text-teal-700 transition-all duration-200"
            >
              <Stethoscope className="w-5 h-5" />
              Doctor Dashboard
            </button>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm text-slate-400 font-medium animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <span>2-minute check</span>
            <span className="hidden sm:block w-1 h-1 rounded-full bg-teal-300" />
            <span>No sign-up needed</span>
            <span className="hidden sm:block w-1 h-1 rounded-full bg-teal-300" />
            <span>Doctor-reviewed logic</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid sm:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="group bg-white rounded-3xl p-7 shadow-card border border-teal-50 hover:shadow-lift hover:-translate-y-1 transition-all duration-300 animate-fade-up"
              style={{ animationDelay: `${0.1 + i * 0.08}s` }}
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.accent} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <f.icon className="w-7 h-7" strokeWidth={2} />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center animate-fade-up" style={{ animationDelay: '0.35s' }}>
          <button
            onClick={() => onNavigate('risk')}
            className="group inline-flex items-center gap-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold px-10 py-4 rounded-2xl shadow-lift hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
          >
            Check My Risk Now
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>
    </div>
  );
}
