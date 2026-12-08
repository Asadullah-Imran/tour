import { LayoutDashboard, Receipt, Scale, Users } from 'lucide-react';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'settle', label: 'Settle', icon: Scale },
];

export default function BottomNav({ activeTab, onChange }) {
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pt-1 pb-3 safe-bottom">
      <div className="pointer-events-auto mx-auto grid max-w-md grid-cols-4 rounded-2xl border border-teal-900/[0.08] bg-white/90 p-1.5 shadow-[0_12px_32px_-12px_rgba(15,61,52,0.18)] backdrop-blur-xl">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all ${
                active
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-[#68807A] hover:text-[#132A26]'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
