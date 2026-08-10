'use client';

import React, { useState } from 'react';
import { Trash2, CheckCircle, XCircle, Tag, Check, X } from 'lucide-react';

interface BulkActionsProps {
  selectedCount: number;
  categories: string[];
  onDeselectAll: () => void;
  onChangeCategory: (newCategory: string) => void;
  onSetAvailability: (available: boolean) => void;
  onDeleteSelected: () => void;
}

export const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  categories,
  onDeselectAll,
  onChangeCategory,
  onSetAvailability,
  onDeleteSelected,
}) => {
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);

  if (selectedCount === 0) return null;

  return (
    <div className="sticky bottom-4 z-30 mx-auto w-full max-w-2xl bg-slate-900 text-white border border-slate-700/80 rounded-2xl p-3 shadow-2xl flex flex-wrap items-center justify-between gap-3 animate-in slide-in-from-bottom-3 duration-200">
      <div className="flex items-center gap-3">
        <span className="bg-emerald-500 text-slate-950 font-bold text-xs px-2.5 py-1 rounded-lg">
          {selectedCount} Selected
        </span>
        <button
          onClick={onDeselectAll}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Deselect
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <button
            onClick={() => setShowCategoryMenu(!showCategoryMenu)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-xl border border-slate-700 transition-colors"
          >
            <Tag className="w-3.5 h-3.5 text-amber-400" />
            Category
          </button>

          {showCategoryMenu && (
            <div className="absolute bottom-full mb-2 left-0 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden py-1 z-40">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700">
                Move to Category
              </div>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    onChangeCategory(cat);
                    setShowCategoryMenu(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700/80 transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => onSetAvailability(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 text-xs font-medium rounded-xl border border-emerald-800/80 transition-colors"
        >
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          Available
        </button>

        <button
          onClick={() => onSetAvailability(false)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-950/80 hover:bg-amber-900 text-amber-300 text-xs font-medium rounded-xl border border-amber-800/80 transition-colors"
        >
          <XCircle className="w-3.5 h-3.5 text-amber-400" />
          Unavailable
        </button>

        <button
          onClick={onDeleteSelected}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-900/80 hover:bg-rose-800 text-rose-200 text-xs font-medium rounded-xl border border-rose-700/80 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
};
