'use client';

import React from 'react';
import { X, BookOpen, ShieldCheck, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

interface DocModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DocModal: React.FC<DocModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <h3>Documentation & Scraper Guidelines</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="space-y-2">
            <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              Extraction Pipeline
            </h4>
            <p>
              The GoFood Menu Scraper utilizes a 3-tier defensive extraction architecture:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Strategy 1 (Structured Data):</strong> Parses Schema.org JSON-LD definitions embedded in the page.
              </li>
              <li>
                <strong>Strategy 2 (Embedded JSON):</strong> Extracts hydration scripts such as Next.js <code className="font-mono">__NEXT_DATA__</code> and <code className="font-mono">window.__INITIAL_STATE__</code>.
              </li>
              <li>
                <strong>Strategy 3 (Cheerio DOM Parser):</strong> Fallback HTML parser scanning headings, card blocks, item titles, prices, and images.
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Security & SSRF Safeguards
            </h4>
            <p>
              The backend API endpoint strictly validates requested URLs against allowed GoFood domains (<code className="font-mono">gofood.co.id</code>, <code className="font-mono">gofood.link</code>) and enforces private IP range blocks (e.g., <code className="font-mono">127.0.0.1</code>, <code className="font-mono">10.x.x.x</code>, <code className="font-mono">192.168.x.x</code>) to prevent SSRF vulnerabilities.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Limitations & Development Scope
            </h4>
            <p>
              This utility is explicitly designed for small-scale development and testing seed data generation, NOT bulk web crawling. If automated scraping is blocked by anti-bot measures, use the <strong>Import Raw HTML</strong> feature to paste page source manually.
            </p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-xl transition-colors"
          >
            Close Documentation
          </button>
        </div>
      </div>
    </div>
  );
};
