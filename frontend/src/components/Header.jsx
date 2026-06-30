import React from "react";
import { Activity, FileCode, ShieldCheck } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-panelBorder bg-canvasBg/90 px-4 py-3 backdrop-blur-md sm:px-5">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-primaryBlue/25 bg-primaryBlue/10 text-blue-300">
            <Activity className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-sm font-semibold tracking-tight text-textPrimary">
              CareerAI
            </span>
            <span className="block truncate text-xs text-textMuted">
              Resume skill gap analyzer
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/55 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-primaryBlue/30 sm:inline-flex"
          >
            <FileCode className="h-3.5 w-3.5" />
            Portfolio
          </a>

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-successGreen/20 bg-successGreen/10 px-2.5 py-2 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">API</span>
            Online
          </div>
        </div>
      </div>
    </header>
  );
}
