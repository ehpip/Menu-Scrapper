'use client';

import React from 'react';
import { ImportHistory as HistoryType } from '@/types/menu';
import { History, ArrowUpRight, Clock, Store } from 'lucide-react';

interface ImportHistoryProps {
  history: HistoryType[];
  onRestoreHistory: (entry: HistoryType) => void;
  onClearHistory: () => void;
}

export const ImportHistory: React.FC<ImportHistoryProps> = ({
  history,
  onRestoreHistory,
  onClearHistory,
}) => {
  if (history.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs my-4 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Recent Scrapes & Imports
          </h3>
        </div>
        <button
          onClick={onClearHistory}
          className="text-xs text-slate-400 hover:text-rose-500 transition-colors"
        >
          Clear History
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {history.map((entry) => (
          <div
            key={entry.id}
            onClick={() => onRestoreHistory(entry)}
            className="p-3.5 bg-slate-50 dark:bg-slate-950/80 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800 rounded-xl cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-emerald-600 shrink-0" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-[150px]">
                  {entry.restaurantName}
                </h4>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {entry.itemCount} items
              </span>
              <span className="flex items-center gap-1 font-mono text-[10px]">
                <Clock className="w-3 h-3 text-slate-400" />
                {new Date(entry.importedAt).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
