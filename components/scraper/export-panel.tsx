'use client';

import React, { useState } from 'react';
import { Store, MenuItem } from '@/types/menu';
import { exportToJson } from '@/lib/utils/json';
import { exportToCsv } from '@/lib/utils/csv';
import {
  Download,
  Copy,
  Check,
  Sparkles,
  Sliders,
  FileJson,
  FileSpreadsheet,
  RefreshCw,
  Zap,
} from 'lucide-react';

interface ExportPanelProps {
  store: Store;
  selectedItemIds: string[];
  onGenerateDummy: (config: {
    storeName: string;
    randomizePrices: boolean;
    generateDescriptions: boolean;
    generatePlaceholderImages: boolean;
  }) => void;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
  store,
  selectedItemIds,
  onGenerateDummy,
}) => {
  const [storeName, setStoreName] = useState(store.name);
  const [randomizePrices, setRandomizePrices] = useState(false);
  const [generateDescriptions, setGenerateDescriptions] = useState(true);
  const [generatePlaceholderImages, setGeneratePlaceholderImages] = useState(true);
  const [copied, setCopied] = useState(false);

  const selectedItems = store.categories.flatMap((cat) =>
    cat.items.filter((item) => selectedItemIds.includes(item.id))
  );

  const activeItemsCount = selectedItems.length > 0 ? selectedItems.length : store.categories.flatMap(c => c.items).length;

  const handleApplyGenerator = () => {
    onGenerateDummy({
      storeName,
      randomizePrices,
      generateDescriptions,
      generatePlaceholderImages,
    });
  };

  const handleDownloadJson = () => {
    const jsonStr = exportToJson(store);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${store.name.toLowerCase().replace(/\s+/g, '-')}-menu.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const items = store.categories.flatMap((cat) => cat.items);
    const csvStr = exportToCsv(items);
    const blob = new Blob([csvStr], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${store.name.toLowerCase().replace(/\s+/g, '-')}-menu.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = () => {
    const jsonStr = exportToJson(store);
    navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-4">
      {/* Configuration Card */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg text-emerald-600 dark:text-emerald-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Generate Dummy Data Options
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Transform scraped restaurant items into clean seed dataset for development.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Store / Restaurant Name
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Randomize Prices
                </span>
                <input
                  type="checkbox"
                  checked={randomizePrices}
                  onChange={(e) => setRandomizePrices(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                Applies realistic ±10% adjustments preserving IDR currency rules.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Auto Descriptions
                </span>
                <input
                  type="checkbox"
                  checked={generateDescriptions}
                  onChange={(e) => setGenerateDescriptions(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                Generates descriptions for items missing descriptions.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Placeholder Images
                </span>
                <input
                  type="checkbox"
                  checked={generatePlaceholderImages}
                  onChange={(e) => setGeneratePlaceholderImages(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                Fills missing image URLs with deterministic high-res placeholders.
              </p>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Target items count: <strong className="text-emerald-600 font-bold">{activeItemsCount}</strong>
            </span>
            <button
              onClick={handleApplyGenerator}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              <Zap className="w-4 h-4" />
              Apply & Transform
            </button>
          </div>
        </div>
      </div>

      {/* Export Action Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col justify-between space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-emerald-400">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-bold text-base text-slate-100">Export Ready Dataset</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Download or copy normalized dummy data in standardized JSON or CSV formats for seeding your app database.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleDownloadJson}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-xs"
          >
            <FileJson className="w-4 h-4" />
            Download JSON
          </button>

          <button
            onClick={handleDownloadCsv}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Download CSV
          </button>

          <button
            onClick={handleCopyJson}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700/80 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy JSON String</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 font-mono text-center">
          Format: Food Ordering Schema v1
        </div>
      </div>
    </div>
  );
};
