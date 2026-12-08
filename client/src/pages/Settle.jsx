import { CheckCircle2, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { formatMoney } from '../utils/format';
import { getAvatarStyle, getInitials } from '../utils/theme';

export default function Settle({ summary }) {
  if (!summary) return null;

  const { memberBalances, settlementStats } = summary;
  const overpaid = memberBalances
    .filter((m) => m.netBalance > 0)
    .sort((a, b) => b.netBalance - a.netBalance);
  const due = memberBalances
    .filter((m) => m.netBalance < 0)
    .sort((a, b) => a.netBalance - b.netBalance);
  const settled = memberBalances.filter((m) => m.netBalance === 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#132A26]">End-of-Tour Settlement</h2>
        <p className="text-xs text-[#526A64]">
          Who gave extra (refund) and who needs to pay to balance the tour
        </p>
      </div>

      {/* Summary Box */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-teal-200/70 bg-gradient-to-br from-white to-[#EEF9F5] p-3 text-center shadow-2xs">
          <p className="text-[11px] font-semibold text-[#526A64]">Manager Cash</p>
          <p className="mt-1 text-sm font-extrabold text-teal-800 tabular-nums">
            {formatMoney(settlementStats.cashLeft)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 p-3 text-center shadow-2xs">
          <p className="text-[11px] font-semibold text-emerald-700">Total Refunds</p>
          <p className="mt-1 text-sm font-extrabold text-emerald-700 tabular-nums">
            {formatMoney(settlementStats.totalOverpaid)}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200/70 bg-rose-50/80 p-3 text-center shadow-2xs">
          <p className="text-[11px] font-semibold text-rose-700">Total Due</p>
          <p className="mt-1 text-sm font-extrabold text-rose-700 tabular-nums">
            {formatMoney(settlementStats.totalDue)}
          </p>
        </div>
      </div>

      {/* Overpaid -> Manager pays back */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <ArrowDownCircle className="h-4 w-4" />
          To Receive Refund ({overpaid.length})
        </div>
        {overpaid.length === 0 ? (
          <p className="rounded-2xl border border-teal-900/[0.07] bg-white/90 p-4 text-xs text-[#7B918B]">
            Nobody has overpaid.
          </p>
        ) : (
          overpaid.map((m) => (
            <div
              key={m._id}
              className="flex items-center justify-between rounded-2xl border border-emerald-200/80 bg-white/90 px-4 py-3 shadow-[0_6px_24px_-12px_rgba(15,61,52,0.10)] backdrop-blur-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarStyle(
                    m.name
                  )}`}
                >
                  {getInitials(m.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#132A26]">{m.name}</p>
                  <p className="text-[11px] text-[#526A64] tabular-nums">
                    Gave {formatMoney(m.contributed)} · Share {formatMoney(m.share)}
                  </p>
                </div>
              </div>
              <div className="ml-2 shrink-0 text-right">
                <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
                  +{formatMoney(m.netBalance)}
                </span>
                <p className="mt-0.5 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Get back
                </p>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Due -> Member pays Manager */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
          <ArrowUpCircle className="h-4 w-4" />
          Needs to Pay ({due.length})
        </div>
        {due.length === 0 ? (
          <p className="rounded-2xl border border-teal-900/[0.07] bg-white/90 p-4 text-xs text-[#7B918B]">
            Nobody owes any balance.
          </p>
        ) : (
          due.map((m) => (
            <div
              key={m._id}
              className="flex items-center justify-between rounded-2xl border border-rose-200/80 bg-white/90 px-4 py-3 shadow-[0_6px_24px_-12px_rgba(15,61,52,0.10)] backdrop-blur-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarStyle(
                    m.name
                  )}`}
                >
                  {getInitials(m.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#132A26]">{m.name}</p>
                  <p className="text-[11px] text-[#526A64] tabular-nums">
                    Gave {formatMoney(m.contributed)} · Share {formatMoney(m.share)}
                  </p>
                </div>
              </div>
              <div className="ml-2 shrink-0 text-right">
                <span className="text-sm font-extrabold text-rose-700 tabular-nums">
                  {formatMoney(Math.abs(m.netBalance))}
                </span>
                <p className="mt-0.5 inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                  To pay
                </p>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Settled */}
      {settled.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#526A64]">
            <CheckCircle2 className="h-4 w-4" />
            Settled ({settled.length})
          </div>
          <div className="divide-y divide-teal-900/[0.06] rounded-2xl border border-teal-900/[0.07] bg-white/90 shadow-[0_6px_24px_-12px_rgba(15,61,52,0.10)] backdrop-blur-sm">
            {settled.map((m) => (
              <div key={m._id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarStyle(
                      m.name
                    )}`}
                  >
                    {getInitials(m.name)}
                  </div>
                  <span className="truncate text-sm font-semibold text-[#132A26]">
                    {m.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold text-[#526A64] tabular-nums">
                    {formatMoney(m.contributed)} / {formatMoney(m.share)}
                  </span>
                  <span className="rounded-full bg-[#EEF5F2] px-2 py-0.5 text-[10px] font-semibold text-[#526A64]">
                    Even
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
