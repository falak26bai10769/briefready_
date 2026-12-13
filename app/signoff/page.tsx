"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

interface SignoffPayload {
  ch: string;
  h: string;
  g: string;
  del: string;
  t: string;
  b: string;
  tech: string;
  dod: string;
  ok: string[];
  ex: string[];
  dep: string[];
}

function decodePayload(raw: string | null): SignoffPayload | null {
  if (!raw) return null;
  try {
    const json = decodeURIComponent(escape(atob(raw)));
    const p = JSON.parse(json) as SignoffPayload;
    if (!p || typeof p.h !== "string" || typeof p.g !== "string") return null;
    return p;
  } catch {
    return null;
  }
}

function SignoffContent() {
  const params = useSearchParams();
  const data = useMemo(() => decodePayload(params.get("d")), [params]);
  const [clientName, setClientName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!data) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-rose-500/30 bg-slate-950/90 p-8 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
          Invalid or Missing Scope Payload
        </p>
        <h1 className="text-xl font-bold text-slate-100">Unable to Load Scope Sign-Off</h1>
        <p className="text-sm text-slate-400">
          This sign-off link is incomplete or malformed. Ask your builder to generate a fresh link
          from BriefReady.
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950"
        >
          Open BriefReady Console
        </Link>
      </div>
    );
  }

  const countersignedReceipt = [
    `BRIEFREADY COUNTERSIGNED SCOPE RECEIPT`,
    `Client Name: ${clientName.trim() || "Client Representative"}`,
    `Status: APPROVED & LOCKED`,
    `SHA-256 Scope-Lock Seal: ${data.h}`,
    `Channel: ${data.ch}`,
    `Goal: ${data.g}`,
    `Deliverables: ${data.del}`,
    `Timeline: ${data.t} | Budget: ${data.b}`,
    "",
    "Confirmed Deliverables:",
    ...(data.ok.length ? data.ok.map((x) => `- ${x}`) : ["- None"]),
    "",
    "Excluded Unconfirmed Items:",
    ...(data.ex.length ? data.ex.map((x) => `- ${x}`) : ["- None"]),
  ].join("\n");

  const copySigned = async () => {
    await navigator.clipboard.writeText(countersignedReceipt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-cyan-400/25 bg-slate-950/90 p-6 sm:p-8 shadow-2xl">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-5">
        <div>
          <span className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-0.5 text-[11px] font-semibold text-cyan-300">
            VERIFIED CLIENT SCOPE PORTAL &bull; {data.ch}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-100">
            Project Scope &amp; Commercial Sign-Off
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Generated via BriefReady Zero-Assumption Scoping Console. Unstated assumptions are
            explicitly excluded.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 hover:bg-white/[0.08]"
        >
          Open Workspace
        </Link>
      </div>

      <div className="rounded-xl border border-cyan-400/25 bg-cyan-950/20 p-3.5 font-mono text-xs text-cyan-200 break-all">
        <span className="font-semibold text-cyan-400">SHA-256 SCOPE-LOCK SEAL:</span> {data.h}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-sm">
        <div className="rounded-xl border border-white/[0.07] bg-slate-900/70 p-3.5 sm:col-span-2">
          <p className="text-xs text-slate-500">Project Goal</p>
          <p className="mt-1 font-medium text-slate-100">{data.g}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-slate-900/70 p-3.5 sm:col-span-2">
          <p className="text-xs text-slate-500">Confirmed Deliverables</p>
          <p className="mt-1 font-medium text-slate-100">{data.del}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-slate-900/70 p-3.5">
          <p className="text-xs text-slate-500">Timeline</p>
          <p className="mt-1 font-medium text-slate-100">{data.t}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-slate-900/70 p-3.5">
          <p className="text-xs text-slate-500">Budget / Estimate</p>
          <p className="mt-1 font-medium text-cyan-300">{data.b}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-slate-900/70 p-3.5">
          <p className="text-xs text-slate-500">Tech Stack</p>
          <p className="mt-1 font-medium text-slate-100">{data.tech}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-slate-900/70 p-3.5">
          <p className="text-xs text-slate-500">Definition of Done</p>
          <p className="mt-1 font-medium text-slate-100">{data.dod}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/15 p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            Included in Scope ({data.ok.length})
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
            {data.ok.length === 0 ? (
              <li>No confirmed items listed.</li>
            ) : (
              data.ok.map((item, i) => <li key={i}>✓ {item}</li>)
            )}
          </ul>
        </div>

        <div className="rounded-xl border border-amber-500/20 bg-amber-950/15 p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            Excluded Unconfirmed Items ({data.ex.length})
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
            {data.ex.length === 0 ? (
              <li>All items confirmed.</li>
            ) : (
              data.ex.map((item, i) => <li key={i}>• {item}</li>)
            )}
          </ul>
        </div>
      </div>

      {data.dep.length > 0 && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-950/15 p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            Pending Client Inputs Required Before Kickoff ({data.dep.length})
          </h2>
          <ul className="mt-2 space-y-1 text-xs text-slate-300">
            {data.dep.map((d, i) => (
              <li key={i}>• {d}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-slate-900/90 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Client Countersignature
        </p>
        <input
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Enter your full name or company name to countersign…"
          className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-cyan-400/50 focus:outline-none"
        />
        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="h-4 w-4 accent-cyan-400"
          />
          I confirm that the deliverables, timeline, and budget above accurately reflect our agreed
          v1 scope.
        </label>
        <button
          type="button"
          disabled={!agreed || !clientName.trim()}
          onClick={copySigned}
          className="w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-40"
        >
          {copied
            ? "Countersigned Receipt Copied — Paste Back to Builder!"
            : "Approve & Copy Countersigned Receipt"}
        </button>
      </div>
    </div>
  );
}

export default function SignoffPage() {
  return (
    <main className="min-h-screen bg-[#070b14] px-4 py-10 text-slate-200">
      <Suspense fallback={<div className="text-center text-sm text-slate-400">Loading scope…</div>}>
        <SignoffContent />
      </Suspense>
    </main>
  );
}
