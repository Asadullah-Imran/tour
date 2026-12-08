import { Plus } from 'lucide-react';

export default function ItemCombobox({ value, onChange, items }) {
  const query = value.trim().toLowerCase();
  const filtered = query
    ? items.filter((it) => it.name.toLowerCase().includes(query))
    : items;

  const exactMatch = items.some((it) => it.name.toLowerCase() === query);

  return (
    <div className="space-y-2.5">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Select below or type a new item (e.g. Resort)"
        required
        className="w-full rounded-xl border border-[#D5E3DD] bg-white/90 px-3.5 py-2.5 text-base text-[#132A26] outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
      />

      <div className="flex flex-wrap gap-1.5">
        {filtered.slice(0, 10).map((it) => {
          const selected = it.name.toLowerCase() === query;
          return (
            <button
              key={it._id || it.name}
              type="button"
              onClick={() => onChange(it.name)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                selected
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-[#EEF5F2] text-[#35524C] hover:bg-teal-50 hover:text-teal-800'
              }`}
            >
              {it.name}
            </button>
          );
        })}

        {value.trim() && !exactMatch && (
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
            <Plus className="h-3 w-3" />
            New item &ldquo;{value.trim()}&rdquo; will be saved
          </span>
        )}
      </div>
    </div>
  );
}
