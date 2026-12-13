"use client";

import { useEffect, useState } from "react";
import type { AuditResult } from "@/lib/types";
import { btn, field, label, primary } from "@/components/Parts";

interface LineItem {
  id: string;
  task: string;
  hours: number;
  included: boolean;
}

function inferLineItems(result: AuditResult): LineItem[] {
  const rows: LineItem[] = [];
  const confirmed = result.items.filter((i) => i.status === "Confirmed");

  for (const it of confirmed) {
    const r = it.requirement.toLowerCase();
    let hours = 8;
    if (r.includes("e-commerce") || r.includes("store")) hours = 32;
    else if (r.includes("dashboard") || r.includes("app")) hours = 28;
    else if (r.includes("website") || r.includes("redesign")) hours = 18;
    else if (r.includes("landing")) hours = 10;
    else if (r.includes("payment")) hours = 8;
    else if (r.includes("admin")) hours = 14;
    else if (r.includes("login") || r.includes("auth")) hours = 8;
    else if (r.includes("api") || r.includes("integration")) hours = 10;
    else if (r.includes("bug") || r.includes("fix")) hours = 6;
    else if (r.includes("seo") || r.includes("blog")) hours = 6;
    else if (r.includes("supply materials") || r.includes("wants a call")) continue;

    rows.push({
      id: it.id,
      task: it.requirement,
      hours,
      included: true,
    });
  }

  if (rows.length === 0) {
    rows.push({ id: "q1", task: "Discovery, Architecture & Core Build", hours: 16, included: true });
  }
  rows.push({ id: "qa", task: "QA Testing, Deployment & Handover", hours: 4, included: true });
  return rows;
}

export default function QuoteEstimator({
  result,
  auditedText,
  onApplyBudget,
}: {
  result: AuditResult;
  auditedText: string;
  onApplyBudget: (formattedBudget: string, formattedTimeline: string) => void;
}) {
  const [items, setItems] = useState<LineItem[]>(() => inferLineItems(result));
  const [rate, setRate] = useState<number>(1500);
  const [currency, setCurrency] = useState<"₹" | "$">("₹");
  const [rush, setRush] = useState<boolean>(() =>
    /asap|urgent|next week|tomorrow|friday|jaldi|days?/i.test(auditedText)
  );
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    setItems(inferLineItems(result));
    setRush(/asap|urgent|next week|tomorrow|friday|jaldi|days?/i.test(auditedText));
  }, [result, auditedText]);

  const activeHours = items.reduce((sum, i) => (i.included ? sum + Math.max(0, i.hours) : sum), 0);
  const multiplier = rush ? 1.25 : 1;
  const total = Math.round(activeHours * rate * multiplier);
  const estDays = Math.max(2, Math.ceil(activeHours / 6));

  const addLine = () => {
    if (!newTask.trim()) return;
    setItems((prev) => [
      ...prev,
      { id: `c_${Date.now()}`, task: newTask.trim(), hours: 6, included: true },
    ]);
    setNewTask("");
  };

  return (
    <div className="rounded-xl border border-violet-400/25 bg-violet-950/10 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className={`${label} text-violet-300`}>Smart Effort &amp; Quote Estimator</p>
          <p className="text-xs text-slate-400">
            Auto-sized from confirmed deliverables. Push directly into the Brief &amp; PDF Proposal.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={currency}
            onChange={(e) => {
              const c = e.target.value as "₹" | "$";
              setCurrency(c);
              setRate(c === "₹" ? 1500 : 40);
            }}
            className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs text-slate-200"
          >
            <option value="₹">INR (₹)</option>
            <option value="$">USD ($)</option>
          </select>
          <input
            type="number"
            min={1}
            value={rate}
            onChange={(e) => setRate(Math.max(1, Number(e.target.value)))}
            className="w-24 rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
            title="Hourly rate"
          />
          <span className="text-xs text-slate-500">/hr</span>
        </div>
      </div>

      <div className="space-y-1.5">
        {items.map((it) => (
          <div
            key={it.id}
            className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/60 px-3 py-2 text-xs"
          >
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={it.included}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x) => (x.id === it.id ? { ...x, included: e.target.checked } : x))
                  )
                }
                className="h-3.5 w-3.5 accent-violet-400"
              />
              <span className={it.included ? "truncate text-slate-200" : "truncate text-slate-500 line-through"}>
                {it.task}
              </span>
            </label>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                min={0}
                value={it.hours}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x) => (x.id === it.id ? { ...x, hours: Number(e.target.value) } : x))
                  )
                }
                className="w-14 rounded border border-white/10 bg-slate-900 px-1.5 py-0.5 text-right text-slate-200"
              />
              <span className="text-slate-500">hrs</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addLine()}
          placeholder="Add custom deliverable line item…"
          className={`${field} py-1.5 text-xs`}
        />
        <button type="button" onClick={addLine} className={`${btn} shrink-0 py-1.5 text-xs`}>
          + Add
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-950/80 px-3.5 py-2.5">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-amber-200">
          <input
            type="checkbox"
            checked={rush}
            onChange={(e) => setRush(e.target.checked)}
            className="h-3.5 w-3.5 accent-amber-400"
          />
          Urgent / Rush timeline (+25%)
        </label>
        <div className="text-right">
          <p className="text-xs text-slate-400">
            {activeHours} hrs &bull; ~{estDays} working days
          </p>
          <p className="text-base font-bold text-cyan-300">
            {currency}
            {total.toLocaleString()}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          onApplyBudget(
            `${currency}${total.toLocaleString()} (${activeHours} hrs @ ${currency}${rate}/hr${rush ? ", incl. 25% rush" : ""})`,
            `~${estDays} working days (${activeHours} estimated hours)`
          )
        }
        className={`${primary} w-full`}
      >
        Sync Estimate into Brief &amp; Client Proposal
      </button>
    </div>
  );
}
