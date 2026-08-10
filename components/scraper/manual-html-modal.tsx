'use client';

import React, { useState } from 'react';
import { X, Code2, Sparkles } from 'lucide-react';
import { pruneHtmlContent } from '@/lib/scraper/gofood/cleaner';

interface ManualHtmlModalProps {
  isOpen: boolean;
  onClose: () => void;
  onParseHtml: (html: string) => void;
}

export const ManualHtmlModal: React.FC<ManualHtmlModalProps> = ({
  isOpen,
  onClose,
  onParseHtml,
}) => {
  const [htmlContent, setHtmlContent] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!htmlContent.trim()) {
      setError('Please paste raw GoFood page HTML content.');
      return;
    }
    setError('');
    const pruned = pruneHtmlContent(htmlContent.trim());
    onParseHtml(pruned || htmlContent.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold">
            <Code2 className="w-5 h-5 text-emerald-600" />
            <h3>Import Raw GoFood HTML</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            If automatic web scraping is blocked or restricted, open the GoFood restaurant page in your browser, press <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono">Ctrl+U</code> (or right-click → View Page Source), copy the HTML, and paste it below.
          </p>

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs rounded-lg">
              {error}
            </div>
          )}

          <div>
            <textarea
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              rows={10}
              placeholder="Paste raw HTML source here (<!DOCTYPE html>...)"
              className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-xl shadow-xs transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Parse & Extract HTML
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
