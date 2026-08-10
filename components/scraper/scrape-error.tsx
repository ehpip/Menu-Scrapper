'use client';

import React from 'react';
import { AlertTriangle, RefreshCw, FileCode, Sparkles } from 'lucide-react';

interface ScrapeErrorProps {
  error: string;
  onRetry?: () => void;
  onOpenManualHtml?: () => void;
  onLoadDemo?: () => void;
}

export const ScrapeError: React.FC<ScrapeErrorProps> = ({
  error,
  onRetry,
  onOpenManualHtml,
  onLoadDemo,
}) => {
  return (
    <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl p-6 shadow-sm my-4">
      <div className="flex items-start gap-4">
        <div className="p-2.5 bg-rose-100 dark:bg-rose-900/60 rounded-lg text-rose-600 dark:text-rose-400 shrink-0">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="flex-1">
          <h3 className="text-base font-semibold text-rose-900 dark:text-rose-200">
            Unable to Extract Menu
          </h3>
          <p className="mt-1 text-sm text-rose-700 dark:text-rose-300/90 leading-relaxed">
            {error || 'The page could not be accessed or its menu structure was not recognized.'}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium rounded-lg shadow-xs transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Try Again
              </button>
            )}

            {onOpenManualHtml && (
              <button
                type="button"
                onClick={onOpenManualHtml}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium rounded-lg shadow-xs transition-colors"
              >
                <FileCode className="w-3.5 h-3.5" />
                Import Raw HTML
              </button>
            )}

            {onLoadDemo && (
              <button
                type="button"
                onClick={onLoadDemo}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg shadow-xs transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Load Demo Restaurant
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
