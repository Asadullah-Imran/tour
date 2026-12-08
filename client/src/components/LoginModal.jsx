import { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginModal() {
  const { showLoginModal, setShowLoginModal, login } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!showLoginModal) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(password);
      setPassword('');
    } catch (err) {
      setError(err.message || 'Incorrect password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-teal-950/25 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl border border-teal-900/[0.08] bg-white p-6 shadow-[0_20px_50px_-15px_rgba(15,61,52,0.25)] sm:rounded-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-200/70">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#132A26]">Unlock Manager Mode</h2>
              <p className="text-xs text-[#526A64]">Enter password to add or edit records</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowLoginModal(false)}
            className="rounded-full p-1.5 text-[#7B918B] hover:bg-[#EEF5F2] hover:text-[#132A26]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#35524C]">
              Manager Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoFocus
              required
              className="w-full rounded-xl border border-[#D5E3DD] bg-white/90 px-3.5 py-3 text-base text-[#132A26] outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? 'Unlocking...' : 'Unlock Editing'}
          </button>
        </form>
      </div>
    </div>
  );
}
