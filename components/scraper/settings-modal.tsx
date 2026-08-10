'use client';

import React from 'react';
import { X, Settings, ShieldAlert, Cpu } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  useMock: boolean;
  onToggleMock: (val: boolean) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  useMock,
  onToggleMock,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold">
            <Settings className="w-5 h-5 text-emerald-600" />
            <h3>Scraper Settings</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="space-y-0.5">
              <span className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-emerald-500" />
                Mock Scraper Mode
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Returns instant realistic test data without fetching external websites.
              </p>
            </div>
            <input
              type="checkbox"
              checked={useMock}
              onChange={(e) => onToggleMock(e.target.checked)}
              className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
            />
          </div>

          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl text-amber-900 dark:text-amber-200 space-y-1">
            <span className="font-bold flex items-center gap-1">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              Timeout & Limits
            </span>
            <p className="text-[11px] leading-relaxed">
              Default timeout: 10,000 ms. Max response download size: 5 MB. Rate limit: 10 requests / min per IP.
            </p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-xl transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
