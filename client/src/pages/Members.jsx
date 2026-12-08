import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2, UserPlus, Wallet, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatMoney, toInputDate } from '../utils/format';
import { getAvatarStyle, getInitials } from '../utils/theme';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Members({
  summary,
  members,
  contributions,
  onRefresh,
  cashModalOpen,
  setCashModalOpen,
}) {
  const { isManager } = useAuth();
  const [expandedId, setExpandedId] = useState(null);

  // Member modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [memberName, setMemberName] = useState('');
  const [memberNote, setMemberNote] = useState('');
  const [memberError, setMemberError] = useState('');
  const [savingMember, setSavingMember] = useState(false);

  // Cash contribution modal
  const [editingCash, setEditingCash] = useState(null);
  const [cashMemberId, setCashMemberId] = useState('');
  const [cashAmount, setCashAmount] = useState('');
  const [cashNote, setCashNote] = useState('');
  const [cashDate, setCashDate] = useState(toInputDate());
  const [cashError, setCashError] = useState('');
  const [savingCash, setSavingCash] = useState(false);

  // Delete confirmation popup
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const balances = summary?.memberBalances || [];

  useEffect(() => {
    if (!cashModalOpen) {
      setEditingCash(null);
      return;
    }
    if (!editingCash) {
      setCashMemberId((prev) => prev || members[0]?._id || '');
      setCashAmount('');
      setCashNote('');
      setCashDate(toInputDate());
      setCashError('');
    }
  }, [cashModalOpen, editingCash, members]);

  function openAddMember() {
    setEditingMember(null);
    setMemberName('');
    setMemberNote('');
    setMemberError('');
    setMemberModalOpen(true);
  }

  function openEditMember(m) {
    setEditingMember(m);
    setMemberName(m.name);
    setMemberNote(m.note || '');
    setMemberError('');
    setMemberModalOpen(true);
  }

  async function handleSaveMember(e) {
    e.preventDefault();
    setMemberError('');
    setSavingMember(true);
    try {
      const payload = { name: memberName.trim(), note: memberNote.trim() };
      if (editingMember) {
        await api.put(`/members/${editingMember._id}`, payload);
      } else {
        await api.post('/members', payload);
      }
      setMemberModalOpen(false);
      await onRefresh();
    } catch (err) {
      setMemberError(err.message);
    } finally {
      setSavingMember(false);
    }
  }

  function requestDeleteMember(m) {
    setDeleteError('');
    setDeleteDialog({
      type: 'member',
      item: m,
      title: `Remove ${m.name}?`,
      message: `This will remove ${m.name} and delete all of their cash contributions.`,
      confirmLabel: 'Remove',
    });
  }

  function openAddCash(preselectMemberId = '') {
    setEditingCash(null);
    setCashMemberId(preselectMemberId || members[0]?._id || '');
    setCashAmount('');
    setCashNote('');
    setCashDate(toInputDate());
    setCashError('');
    setCashModalOpen(true);
  }

  function openEditCash(c) {
    setEditingCash(c);
    setCashMemberId(c.memberId?._id || c.memberId);
    setCashAmount(String(c.amount));
    setCashNote(c.note || '');
    setCashDate(toInputDate(c.date));
    setCashError('');
    setCashModalOpen(true);
  }

  async function handleSaveCash(e) {
    e.preventDefault();
    setCashError('');
    setSavingCash(true);
    try {
      const payload = {
        memberId: cashMemberId,
        amount: Number(cashAmount),
        note: cashNote.trim(),
        date: cashDate,
      };
      if (editingCash) {
        await api.put(`/contributions/${editingCash._id}`, payload);
      } else {
        await api.post('/contributions', payload);
      }
      setCashModalOpen(false);
      await onRefresh();
    } catch (err) {
      setCashError(err.message);
    } finally {
      setSavingCash(false);
    }
  }

  function requestDeleteCash(c, memberName) {
    setDeleteError('');
    setDeleteDialog({
      type: 'cash',
      item: c,
      title: 'Delete Cash Contribution?',
      message: `Remove +${formatMoney(c.amount)} from ${memberName}? Cash left with manager will update immediately.`,
      confirmLabel: 'Delete',
    });
  }

  async function confirmDelete() {
    if (!deleteDialog) return;
    setDeleting(true);
    setDeleteError('');
    try {
      if (deleteDialog.type === 'member') {
        await api.delete(`/members/${deleteDialog.item._id}`);
      } else {
        await api.delete(`/contributions/${deleteDialog.item._id}`);
      }
      setDeleteDialog(null);
      await onRefresh();
    } catch (err) {
      setDeleteError(err.message || 'Delete failed. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#132A26]">Members &amp; Cash In</h2>
          <p className="text-xs text-[#526A64]">
            {members.length} {members.length === 1 ? 'member' : 'members'} in tour
          </p>
        </div>
        {isManager && (
          <div className="flex items-center gap-2">
            <button
              onClick={openAddMember}
              className="flex items-center gap-1 rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-[#2E4A44] shadow-2xs ring-1 ring-teal-900/10 active:scale-95"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Member
            </button>
            <button
              onClick={() => openAddCash()}
              disabled={members.length === 0}
              className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-teal-600/20 active:scale-95 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Cash In
            </button>
          </div>
        )}
      </div>

      {balances.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-teal-900/15 bg-white/80 p-8 text-center backdrop-blur-sm">
          <p className="text-sm font-semibold text-[#35524C]">No members added yet</p>
          <p className="mt-1 text-xs text-[#7B918B]">
            {isManager
              ? 'Tap "+ Member" to add your 10–11 tour friends.'
              : 'Members added by the Money Manager will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {balances.map((m) => {
            const expanded = expandedId === m._id;
            const memberContribs = contributions.filter(
              (c) => String(c.memberId?._id || c.memberId) === String(m._id)
            );
            const balanceTone =
              m.netBalance > 0
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                : m.netBalance < 0
                ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70'
                : 'bg-[#EEF5F2] text-[#526A64]';

            return (
              <div
                key={m._id}
                className="overflow-hidden rounded-2xl border border-teal-900/[0.07] bg-white/90 shadow-[0_6px_24px_-12px_rgba(15,61,52,0.10)] backdrop-blur-sm"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedId(expanded ? null : m._id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedId(expanded ? null : m._id);
                    }
                  }}
                  className="flex w-full cursor-pointer items-center justify-between p-3.5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarStyle(
                        m.name
                      )}`}
                    >
                      {getInitials(m.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-[#132A26]">
                          {m.name}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${balanceTone}`}
                        >
                          {m.netBalance > 0
                            ? `+${formatMoney(m.netBalance)} over`
                            : m.netBalance < 0
                            ? `${formatMoney(m.netBalance)} due`
                            : 'Settled'}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-[#526A64] tabular-nums">
                        <span>
                          Gave:{' '}
                          <strong className="text-[#132A26]">
                            {formatMoney(m.contributed)}
                          </strong>
                        </span>
                        <span>
                          Share:{' '}
                          <strong className="text-[#132A26]">{formatMoney(m.share)}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ml-2 flex items-center gap-1 text-[#7B918B]">
                    {expanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-teal-900/[0.06] bg-[#F5FAF8] px-3.5 py-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#526A64]">
                        Contribution History ({memberContribs.length})
                      </span>
                      {isManager && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openAddCash(m._id)}
                            className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-teal-600 to-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs"
                          >
                            <Wallet className="h-3 w-3" />
                            + Cash
                          </button>
                          <button
                            onClick={() => openEditMember(m)}
                            className="rounded-lg p-1.5 text-[#526A64] hover:bg-white hover:text-[#132A26]"
                            aria-label="Edit member"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => requestDeleteMember(m)}
                            className="rounded-lg p-1.5 text-[#526A64] hover:bg-rose-50 hover:text-rose-600"
                            aria-label="Delete member"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {memberContribs.length === 0 ? (
                      <p className="py-2 text-xs text-[#7B918B]">
                        No contributions recorded yet.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {memberContribs.map((c) => (
                          <div
                            key={c._id}
                            className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs ring-1 ring-teal-900/[0.06]"
                          >
                            <div>
                              <span className="font-bold text-teal-700 tabular-nums">
                                +{formatMoney(c.amount)}
                              </span>
                              <span className="ml-2 text-[#7B918B]">
                                {formatDate(c.date)}
                              </span>
                              {c.note && (
                                <p className="mt-0.5 text-[11px] text-[#526A64]">{c.note}</p>
                              )}
                            </div>
                            {isManager && (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openEditCash(c)}
                                  className="rounded p-1 text-[#7B918B] hover:text-[#132A26]"
                                >
                                  <Pencil className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={() => requestDeleteCash(c, m.name)}
                                  className="rounded p-1 text-[#7B918B] hover:text-rose-600"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Member Modal */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-teal-950/25 backdrop-blur-[2px] sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl border border-teal-900/[0.08] bg-white p-5 shadow-[0_20px_50px_-15px_rgba(15,61,52,0.25)] sm:rounded-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#132A26]">
                {editingMember ? 'Edit Member' : 'Add Tour Member'}
              </h3>
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                className="rounded-full p-1.5 text-[#7B918B] hover:bg-[#EEF5F2] hover:text-[#132A26]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveMember} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#35524C]">
                  Name
                </label>
                <input
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Rahim"
                  autoFocus
                  required
                  className="w-full rounded-xl border border-[#D5E3DD] bg-white/90 px-3.5 py-2.5 text-base text-[#132A26] outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#35524C]">
                  Note (optional)
                </label>
                <input
                  type="text"
                  value={memberNote}
                  onChange={(e) => setMemberNote(e.target.value)}
                  placeholder="e.g. Phone or seat no."
                  className="w-full rounded-xl border border-[#D5E3DD] bg-white/90 px-3.5 py-2.5 text-sm text-[#132A26] outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
              {memberError && (
                <p className="rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  {memberError}
                </p>
              )}
              <button
                type="submit"
                disabled={savingMember}
                className="w-full rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 active:scale-[0.99] disabled:opacity-60"
              >
                {savingMember ? 'Saving...' : 'Save Member'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Cash Contribution Modal */}
      {cashModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-teal-950/25 backdrop-blur-[2px] sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl border border-teal-900/[0.08] bg-white p-5 shadow-[0_20px_50px_-15px_rgba(15,61,52,0.25)] sm:rounded-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#132A26]">
                {editingCash ? 'Edit Cash Contribution' : 'Record Cash In'}
              </h3>
              <button
                type="button"
                onClick={() => setCashModalOpen(false)}
                className="rounded-full p-1.5 text-[#7B918B] hover:bg-[#EEF5F2] hover:text-[#132A26]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCash} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#35524C]">
                  Member
                </label>
                <select
                  value={cashMemberId}
                  onChange={(e) => setCashMemberId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#D5E3DD] bg-white px-3.5 py-2.5 text-base text-[#132A26] outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="" disabled>
                    Select member
                  </option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#35524C]">
                    Amount
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="0.01"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(e.target.value)}
                    placeholder="0"
                    required
                    className="w-full rounded-xl border border-[#D5E3DD] bg-white/90 px-3.5 py-2.5 text-base font-semibold text-[#132A26] tabular-nums outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#35524C]">
                    Date
                  </label>
                  <input
                    type="date"
                    value={cashDate}
                    onChange={(e) => setCashDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#D5E3DD] bg-white/90 px-3 py-2.5 text-sm text-[#132A26] outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#35524C]">
                  Note (optional)
                </label>
                <input
                  type="text"
                  value={cashNote}
                  onChange={(e) => setCashNote(e.target.value)}
                  placeholder="e.g. Advance, Extra deposit"
                  className="w-full rounded-xl border border-[#D5E3DD] bg-white/90 px-3.5 py-2.5 text-sm text-[#132A26] outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
              {cashError && (
                <p className="rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  {cashError}
                </p>
              )}
              <button
                type="submit"
                disabled={savingCash}
                className="w-full rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 active:scale-[0.99] disabled:opacity-60"
              >
                {savingCash ? 'Saving...' : 'Save Cash In'}
              </button>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteDialog)}
        title={deleteDialog?.title || ''}
        message={deleteDialog?.message || ''}
        confirmLabel={deleteDialog?.confirmLabel || 'Delete'}
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteDialog(null)}
      />
    </div>
  );
}
