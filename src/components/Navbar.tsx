import { Activity } from 'lucide-react';

interface NavbarProps {
  page: Page;
  onNavigate: (page: Page) => void;
}

export type Page = 'home' | 'risk' | 'doctor';

const links: { id: Page; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'risk', label: 'Check My Risk' },
  { id: 'doctor', label: 'Doctor Dashboard' },
];

export default function Navbar({ page, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-teal-100/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 group"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-soft group-hover:scale-105 transition-transform">
            <Activity className="w-5 h-5 text-white" strokeWidth={2.5} />
          </span>
          <span className="text-xl font-bold text-slate-800 tracking-tight">
            Medi<span className="text-teal-600">Mate</span>
          </span>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2 bg-teal-50/70 rounded-full p-1">
          {links.map((link) => (
            <button
              key={link.id}
              onClick={() => onNavigate(link.id)}
              className={`px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                page === link.id
                  ? 'bg-white text-teal-700 shadow-soft'
                  : 'text-slate-500 hover:text-teal-700'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
