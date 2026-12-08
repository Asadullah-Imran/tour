import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatMoney, toInputDate } from '../utils/format';
import ItemCombobox from '../components/ItemCombobox';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Expenses({
  expenses,
  items,
  members,
  onRefresh,
  modalOpen,
  setModalOpen,
}) {
  const { isManager } = useAuth();
  const [search, setSearch] = useState('');
  const [filterItem, setFilterItem] = useState('ALL');
  const [editing, setEditing] = useState(null);

  // Form state
  const [item, setItem] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(toInputDate());
  const [customSplit, setCustomSplit] = useState(false);
  const [splitIds, setSplitIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const activeMembers = useMemo(() => members.filter((m) => m.isActive), [members]);

  useEffect(() => {
    if (!modalOpen) {
      setEditing(null);
      return;
    }
    if (!editing) {
      setItem('');
      setAmount('');
      setNote('');
      setDate(toInputDate());
      setCustomSplit(false);
      setSplitIds(activeMembers.map((m) => m._id));
      setError('');
    }
  }, [modalOpen, editing, activeMembers]);

  function openAdd() {
    setEditing(null);
    setItem('');
    setAmount('');
    setNote('');
    setDate(toInputDate());
    setCustomSplit(false);
    setSplitIds(activeMembers.map((m) => m._id));
    setError('');
    setModalOpen(true);
  }

  function openEdit(exp) {
    setEditing(exp);
    setItem(exp.item);
    setAmount(String(exp.amount));
    setNote(exp.note || '');
    setDate(toInputDate(exp.date));
    const expIds = (exp.splitAmong || []).map((m) => m._id || m);
    const allActive =
      expIds.length === 0 ||
      (expIds.length === activeMembers.length &&
        activeMembers.every((m) => expIds.includes(m._id)));
    setCustomSplit(!allActive);
    setSplitIds(expIds.length ? expIds : activeMembers.map((m) => m._id));
    setError('');
    setModalOpen(true);
  }

  function toggleSplitMember(id) {
    setSplitIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        item: item.trim(),
        amount: Number(amount),
        note: note.trim(),
        date,
        splitAmong: customSplit ? splitIds : [],
      };
      if (editing) {
        await api.put(`/expenses/${editing._id}`, payload);
      } else {
        await api.post('/expenses', payload);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/expenses/${deleteTarget._id}`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete expense.');
    } finally {
      setDeleting(false);
    }
  }

  const usedItemNames = useMemo(() => {
    const names = Array.from(new Set(expenses.map((e) => e.item)));
    return names.sort();
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (filterItem !== 'ALL' && e.item !== filterItem) return false;
      if (!q) return true;
      return (
        e.item.toLowerCase().includes(q) ||
        (e.note || '').toLowerCase().includes(q)
      );
    });
  }, [expenses, filterItem, search]);

  const totalFiltered = filtered.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#132A26]">Expenses</h2>
          <p className="text-xs text-[#526A64] tabular-nums">
            {filtered.length} entries · Total {formatMoney(totalFiltered)}
          </p>
        </div>
        {isManager && (
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-teal-600/20 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Add Expense
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B918B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search item or note..."
            className="w-full rounded-2xl border border-teal-900/[0.08] bg-white/90 py-2.5 pr-3.5 pl-10 text-sm text-[#132A26] shadow-2xs outline-none placeholder:text-[#7B918B] focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
          />
        </div>

        {usedItemNames.length > 0 && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setFilterItem('ALL')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filterItem === 'ALL'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white/90 text-[#4B635E] ring-1 ring-teal-900/[0.08] hover:bg-white'
              }`}
            >
              All
            </button>
            {usedItemNames.map((name) => (
              <button
                key={name}
                onClick={() => setFilterItem(name)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  filterItem === name
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white/90 text-[#4B635E] ring-1 ring-teal-900/[0.08] hover:bg-white'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Expense List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-teal-900/15 bg-white/80 p-8 text-center backdrop-blur-sm">
          <p className="text-sm font-semibold text-[#35524C]">No expenses found</p>
          <p className="mt-1 text-xs text-[#7B918B]">
            {isManager
              ? 'Tap "Add Expense" to record where cash was spent.'
              : 'Expenses added by the Money Manager will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((exp) => {
            const splitCount = exp.splitAmong?.length || activeMembers.length;
            const isAll = splitCount >= activeMembers.length && activeMembers.length > 0;
            return (
              <div
                key={exp._id}
                className="rounded-2xl border border-teal-900/[0.07] bg-white/90 p-3.5 shadow-[0_6px_24px_-12px_rgba(15,61,52,0.10)] backdrop-blur-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 ring-1 ring-rose-200/60">
                        {exp.item}
                      </span>
                      <span className="text-[11px] font-medium text-[#7B918B]">
                        {formatDate(exp.date)}
                      </span>
                    </div>
                    {exp.note && (
                      <p className="mt-1.5 text-xs text-[#35524C]">{exp.note}</p>
                    )}
                    <p className="mt-1 text-[11px] text-[#7B918B]">
                      Split: {isAll ? `All (${splitCount})` : `${splitCount} selected`}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="text-base font-extrabold text-[#132A26] tabular-nums">
                      {formatMoney(exp.amount)}
                    </span>
                    {isManager && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(exp)}
                          className="rounded-lg p-1.5 text-[#7B918B] hover:bg-[#EEF5F2] hover:text-[#132A26]"
                          aria-label="Edit expense"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setDeleteError('');
                            setDeleteTarget(exp);
                          }}
                          className="rounded-lg p-1.5 text-[#7B918B] hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete expense"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Expense Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-teal-950/25 backdrop-blur-[2px] sm:items-center sm:p-4">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-teal-900/[0.08] bg-white p-5 shadow-[0_20px_50px_-15px_rgba(15,61,52,0.25)] sm:rounded-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#132A26]">
                {editing ? 'Edit Expense' : 'Add Expense'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-[#7B918B] hover:bg-[#EEF5F2] hover:text-[#132A26]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#35524C]">
                  Item / Category
                </label>
                <ItemCombobox value={item} onChange={setItem} items={items} />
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
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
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
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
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
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. 2 rooms advance, lunch at highway"
                  className="w-full rounded-xl border border-[#D5E3DD] bg-white/90 px-3.5 py-2.5 text-sm text-[#132A26] outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              {/* Split options */}
              {activeMembers.length > 0 && (
                <div className="rounded-xl border border-teal-900/[0.08] bg-[#F5FAF8] p-3">
                  <button
                    type="button"
                    onClick={() => setCustomSplit((v) => !v)}
                    className="flex w-full items-center justify-between text-xs font-semibold text-[#35524C]"
                  >
                    <span>
                      Split Among:{' '}
                      <span className="text-teal-700">
                        {customSplit
                          ? `${splitIds.length} selected`
                          : `All active (${activeMembers.length})`}
                      </span>
                    </span>
                    {customSplit ? (
                      <ChevronUp className="h-4 w-4 text-[#7B918B]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#7B918B]" />
                    )}
                  </button>

                  {customSplit && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeMembers.map((m) => {
                        const checked = splitIds.includes(m._id);
                        return (
                          <button
                            key={m._id}
                            type="button"
                            onClick={() => toggleSplitMember(m._id)}
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                              checked
                                ? 'bg-teal-600 text-white'
                                : 'bg-[#EEF5F2] text-[#4B635E] hover:bg-teal-50'
                            }`}
                          >
                            {m.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {error && (
                <p className="rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 active:scale-[0.99] disabled:opacity-60"
              >
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Save Expense'}
              </button>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Expense?"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.item}" (${formatMoney(deleteTarget.amount)})? This will recalculate everyone's balance.`
            : ''
        }
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
