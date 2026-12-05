import { HeartPulse } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-teal-100/60 bg-white mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-slate-400">
          <HeartPulse className="w-4 h-4 text-teal-400" />
          <span className="text-sm">MediMate — Your Health, Connected</span>
        </div>
        <p className="text-sm text-slate-400">Made for Udbhav Hackathon — Healthcare Track</p>
      </div>
    </footer>
  );
}
