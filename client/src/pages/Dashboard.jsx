import { ArrowDownLeft, ArrowUpRight, Plus, Receipt, Users, Wallet } from 'lucide-react';
import { formatDate, formatMoney } from '../utils/format';
import { CATEGORY_COLORS } from '../utils/theme';
import { useAuth } from '../context/AuthContext';

export default function Dashboard({ summary, onQuickAddExpense, onQuickAddCash, onNavigate }) {
  const { isManager } = useAuth();

  if (!summary) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-3xl bg-teal-900/[0.06]" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 animate-pulse rounded-2xl bg-teal-900/[0.06]" />
          <div className="h-24 animate-pulse rounded-2xl bg-teal-900/[0.06]" />
        </div>
      </div>
    );
  }

  const {
    totalCollected,
    totalSpent,
    cashLeft,
    memberCount,
    categoryBreakdown,
    recentActivity,
  } = summary;

  const spentPercent =
    totalCollected > 0 ? Math.round((totalSpent / totalCollected) * 100) : 0;
  const barWidth = Math.min(Math.max(spentPercent, 0), 100);

  return (
    <div className="space-y-5">
      {/* Hero Cash-in-Hand Card */}
      <section className="relative overflow-hidden rounded-3xl border border-teal-200/70 bg-gradient-to-br from-white via-[#F4FBF8] to-[#E6F6F0] p-5 text-[#132A26] shadow-[0_12px_32px_-14px_rgba(13,148,136,0.18)]">
        <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-teal-200/35 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 h-32 w-32 rounded-full bg-sky-200/30 blur-2xl" />

        <div className="relative">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#526A64]">
              Cash Left with Manager
            </span>
            <span className="flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#35524C] ring-1 ring-teal-900/[0.07]">
              <Users className="h-3 w-3 text-teal-600" />
              {memberCount} {memberCount === 1 ? 'person' : 'people'}
            </span>
          </div>

          <div
            className={`mt-2 text-4xl font-extrabold tracking-tight tabular-nums ${
              cashLeft < 0 ? 'text-rose-600' : 'text-teal-700'
            }`}
          >
            {formatMoney(cashLeft)}
          </div>
          <p className="mt-1 text-xs text-[#526A64]">
            {cashLeft < 0
              ? 'Manager spent more than collected cash'
              : 'Remaining cash balance in hand'}
          </p>

          {totalCollected > 0 && (
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#526A64]">
                <span>Budget Used</span>
                <span className="tabular-nums">
                  Spent {spentPercent}% of collected
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-teal-900/[0.08]">
                <div
                  className={`h-full rounded-full transition-all ${
                    cashLeft < 0
                      ? 'bg-rose-500'
                      : 'bg-gradient-to-r from-teal-500 to-emerald-500'
                  }`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-teal-900/[0.06]">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#526A64]">
                <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <ArrowDownLeft className="h-3.5 w-3.5" />
                </span>
                Total Collected
              </div>
              <div className="mt-1 text-lg font-bold text-[#132A26] tabular-nums">
                {formatMoney(totalCollected)}
              </div>
            </div>

            <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-teal-900/[0.06]">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#526A64]">
                <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
                Total Spent
              </div>
              <div className="mt-1 text-lg font-bold text-[#132A26] tabular-nums">
                {formatMoney(totalSpent)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions for Money Manager */}
      {isManager && (
        <section className="grid grid-cols-2 gap-3">
          <button
            onClick={onQuickAddExpense}
            className="flex items-center justify-center gap-2 rounded-2xl border border-rose-200/80 bg-white/95 px-4 py-3 text-sm font-semibold text-rose-700 shadow-xs transition-colors hover:bg-rose-50/60 active:scale-[0.98]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-100/80 text-rose-600">
              <Plus className="h-4 w-4" />
            </span>
            Add Expense
          </button>
          <button
            onClick={onQuickAddCash}
            className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 active:scale-[0.98]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/20 text-white">
              <Wallet className="h-3.5 w-3.5" />
            </span>
            Add Cash In
          </button>
        </section>
      )}

      {/* Where Money Was Used */}
      <section className="rounded-2xl border border-teal-900/[0.07] bg-white/90 p-4 shadow-[0_6px_24px_-12px_rgba(15,61,52,0.10)] backdrop-blur-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#132A26]">Where Money Was Used</h2>
          <button
            onClick={() => onNavigate('expenses')}
            className="text-xs font-semibold text-teal-600 hover:text-teal-700"
          >
            See all
          </button>
        </div>

        {categoryBreakdown.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#7B918B]">
            No expenses recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {categoryBreakdown.map((cat, idx) => {
              const pct = totalSpent > 0 ? Math.round((cat.total / totalSpent) * 100) : 0;
              const barColor = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
              return (
                <div key={cat.item}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#132A26]">
                      {cat.item}{' '}
                      <span className="font-medium text-[#7B918B]">({cat.count})</span>
                    </span>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <span className="font-bold text-[#132A26]">
                        {formatMoney(cat.total)}
                      </span>
                      <span className="rounded-full bg-[#EEF5F2] px-2 py-0.5 text-[10px] font-semibold text-[#526A64]">
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EDF4F1]">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${Math.max(pct, 3)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-teal-900/[0.07] bg-white/90 p-4 shadow-[0_6px_24px_-12px_rgba(15,61,52,0.10)] backdrop-blur-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#132A26]">Recent Activity</h2>
          <Receipt className="h-4 w-4 text-[#7B918B]" />
        </div>

        {recentActivity.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#7B918B]">
            No activity yet. Add members and cash contributions to begin.
          </p>
        ) : (
          <div className="divide-y divide-teal-900/[0.05]">
            {recentActivity.map((act) => {
              const isCashIn = act.type === 'contribution';
              return (
                <div
                  key={`${act.type}-${act._id}`}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isCashIn
                          ? 'bg-teal-50 text-teal-600'
                          : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {isCashIn ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#132A26]">
                        {act.title}
                      </p>
                      <p className="truncate text-[11px] text-[#526A64]">
                        {isCashIn ? 'Cash In' : 'Expense'}
                        {act.note ? ` · ${act.note}` : ''} · {formatDate(act.date)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`ml-2 shrink-0 text-sm font-bold tabular-nums ${
                      isCashIn ? 'text-teal-700' : 'text-rose-600'
                    }`}
                  >
                    {isCashIn ? '+' : '-'}
                    {formatMoney(act.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
