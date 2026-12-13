"use client";

import type { SavedAudit } from "@/lib/secureHistory";

export default function HistoryPanel<T>({
  history,
  onOpen,
  onClear,
}: {
  history: SavedAudit<T>[];
  onOpen: (entry: SavedAudit<T>) => void;
  onClear: () => void;
}) {
  if (!Array.isArray(history) || history.length === 0) return null;

  const getSafeTitle = (item: SavedAudit<T>): string => {
    if (typeof item.title === "string" && item.title.trim()) {
      return item.title;
    }
    const raw = (item.result ?? (item as unknown as { data?: unknown }).data) as
      | { text?: unknown; brief?: { goal?: unknown }; result?: { brief?: { goal?: unknown } } }
      | undefined;

    if (typeof raw?.text === "string" && raw.text.trim()) {
      return raw.text.slice(0, 72);
    }
    if (typeof raw?.brief?.goal === "string" && raw.brief.goal.trim()) {
      return raw.brief.goal;
    }
    if (typeof raw?.result?.brief?.goal === "string" && raw.result.brief.goal.trim()) {
      return raw.result.brief.goal;
    }
    return "Saved audit";
  };

  return (
    <section className="rounded-2xl border border-white/[0.06] bg-slate-900/60 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
          Past audits
        </h2>
        <button
          onClick={onClear}
          className="text-xs text-rose-300 underline underline-offset-4 hover:text-rose-200"
        >
          Clear
        </button>
      </div>
      <ul className="mt-3 space-y-2">
        {history.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => onOpen(item)}
              className="w-full rounded-xl bg-slate-950/50 p-3 text-left transition hover:bg-slate-950"
            >
              <span className="block truncate text-sm font-medium text-slate-100">
                {getSafeTitle(item)}
              </span>
              <span className="block text-xs text-slate-500">{item.savedAt}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
