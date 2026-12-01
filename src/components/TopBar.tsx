import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppView } from '../types/science';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartPlay: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'eksperimen', label: 'Eksperimen' },
  { id: 'coba-nyata', label: 'Coba Nyata' },
  { id: 'buku-stiker', label: 'Buku Stiker' },
];

export function TopBar({ activeView, onNavigate, onStartPlay }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F2]/95 backdrop-blur-sm border-b border-[#E2E8DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('beranda')}
          className="font-display text-xl font-bold tracking-tight text-[#1E2923] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0284C7] rounded"
        >
          Taman Sains Cilik
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0284C7] rounded ${
                  isActive
                    ? 'text-[#0284C7] font-semibold'
                    : 'text-[#526158] hover:text-[#1E2923]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#0284C7] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartPlay();
            }}
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            Mulai Bermain
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#E2E8DF] bg-white text-[#1E2923] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0284C7]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Compact mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8DF] bg-[#FAF8F2] px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 min-h-[44px] rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0284C7] font-semibold border border-[#E2E8DF]'
                    : 'text-[#526158] hover:bg-white/70 hover:text-[#1E2923]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartPlay();
              }}
              className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-xl cursor-pointer"
            >
              Mulai Bermain
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
