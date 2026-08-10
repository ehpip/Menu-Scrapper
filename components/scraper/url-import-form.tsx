'use client';

import React, { useState } from 'react';
import { Search, Sparkles, Code2, Globe, ArrowRight, ShieldCheck } from 'lucide-react';

interface UrlImportFormProps {
  onExtract: (url: string) => void;
  onLoadDemo: () => void;
  onOpenManualHtml: () => void;
  isExtracting: boolean;
}

export const UrlImportForm: React.FC<UrlImportFormProps> = ({
  onExtract,
  onLoadDemo,
  onOpenManualHtml,
  isExtracting,
}) => {
  const [url, setUrl] = useState('');
  const [inputError, setInputError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError('');

    const trimmed = url.trim();
    if (!trimmed) {
      setInputError('Please enter a GoFood restaurant page URL.');
      return;
    }

    if (!trimmed.toLowerCase().startsWith('http://') && !trimmed.toLowerCase().startsWith('https://')) {
      setInputError('URL must start with http:// or https://');
      return;
    }

    onExtract(trimmed);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg text-emerald-600 dark:text-emerald-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Import GoFood Restaurant
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Paste a public GoFood restaurant link to extract categories and menu items.
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-200/80 dark:border-slate-700/80">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          SSRF Safe & Protected
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (inputError) setInputError('');
            }}
            placeholder="https://gofood.co.id/jakarta/restaurant/warung-makan-example-..."
            disabled={isExtracting}
            className={`w-full pl-10 pr-32 py-3 bg-slate-50 dark:bg-slate-950 border ${
              inputError
                ? 'border-rose-500 focus:ring-rose-500'
                : 'border-slate-300 dark:border-slate-700 focus:ring-emerald-500 focus:border-emerald-500'
            } rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:ring-2 transition-all`}
          />
          <button
            type="submit"
            disabled={isExtracting}
            className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-medium text-xs rounded-lg shadow-xs transition-colors inline-flex items-center gap-1.5"
          >
            {isExtracting ? (
              <span>Scraping...</span>
            ) : (
              <>
                <span>Extract Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {inputError && (
          <p className="text-xs text-rose-600 dark:text-rose-400 pl-1 font-medium">{inputError}</p>
        )}
      </form>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
          <span>Supported:</span>
          <code className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-mono text-[11px]">
            gofood.co.id
          </code>
          <code className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-mono text-[11px]">
            gofood.link
          </code>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenManualHtml}
            className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium py-1 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          >
            <Code2 className="w-3.5 h-3.5" />
            Paste HTML
          </button>

          <button
            type="button"
            onClick={onLoadDemo}
            className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 font-medium py-1 px-2.5 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-lg border border-emerald-200 dark:border-emerald-800/60 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Load Demo Restaurant
          </button>
        </div>
      </div>
    </div>
  );
};
