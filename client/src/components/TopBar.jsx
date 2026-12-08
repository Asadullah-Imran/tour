import { Lock, ShieldCheck, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function TopBar() {
  const { isManager, logout, setShowLoginModal } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-teal-900/[0.06] bg-[#F3F7F5]/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-sm shadow-teal-600/20">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-[#132A26]">TourCash</h1>
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#526A64]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isManager ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {isManager ? 'Money Manager Mode' : 'Public View Mode'}
            </p>
          </div>
        </div>

        {isManager ? (
          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/80 transition-colors hover:bg-teal-100/70 active:scale-95"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Manager
          </button>
        ) : (
          <button
            onClick={() => setShowLoginModal(true)}
            className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#35524C] shadow-2xs ring-1 ring-teal-900/10 transition-colors hover:bg-white active:scale-95"
          >
            <Lock className="h-3.5 w-3.5" />
            Unlock Edit
          </button>
        )}
      </div>
    </header>
  );
}
