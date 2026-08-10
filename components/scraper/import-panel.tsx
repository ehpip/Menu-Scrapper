'use client';

import React, { useState } from 'react';
import { parseJson } from '@/lib/utils/json';
import { parseCsv } from '@/lib/utils/csv';
import { Store } from '@/types/menu';
import { Upload, FileText, AlertCircle, CheckCircle, FileCode } from 'lucide-react';

interface ImportPanelProps {
  onImportSuccess: (store: Store) => void;
}

export const ImportPanel: React.FC<ImportPanelProps> = ({ onImportSuccess }) => {
  const [fileContent, setFileContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setErrors([]);
    setSuccessMsg('');

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setFileContent(content);
      processFileContent(file.name, content);
    };
    reader.readAsText(file);
  };

  const processFileContent = (name: string, content: string) => {
    if (name.endsWith('.json')) {
      const result = parseJson(content);
      if (result.errors && result.errors.length > 0) {
        setErrors(result.errors);
      } else if (result.store) {
        setSuccessMsg(`Successfully validated JSON store "${result.store.name}"`);
        onImportSuccess(result.store);
      }
    } else if (name.endsWith('.csv')) {
      const result = parseCsv(content);
      if (result.errors && result.errors.length > 0) {
        setErrors(result.errors);
      } else if (result.items) {
        // Group items into category map
        const catMap = new Map<string, any[]>();
        for (const item of result.items) {
          const cat = item.category || 'General';
          if (!catMap.has(cat)) catMap.set(cat, []);
          catMap.get(cat)!.push(item);
        }

        const categories = Array.from(catMap.entries()).map(([name, items], idx) => ({
          id: `cat_${idx}`,
          name,
          items,
        }));

        const store: Store = {
          id: `store_imported_${Date.now()}`,
          name: name.replace('.csv', ''),
          categories,
          createdAt: new Date().toISOString(),
        };

        setSuccessMsg(`Successfully imported ${result.items.length} items from CSV.`);
        onImportSuccess(store);
      }
    } else {
      setErrors(['Unsupported file extension. Please upload a .json or .csv file.']);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs my-4 space-y-5">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
          <Upload className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Import Existing JSON / CSV Data
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Upload previously exported menu files to restore or edit dataset.
          </p>
        </div>
      </div>

      <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-2xl p-8 text-center bg-slate-50/50 dark:bg-slate-950/50 transition-colors cursor-pointer relative">
        <input
          type="file"
          accept=".json,.csv"
          onChange={handleFileUpload}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <FileCode className="w-10 h-10 mx-auto text-slate-400 mb-3" />
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Drop your JSON or CSV file here, or click to browse
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Supports <code className="text-emerald-600 font-mono">.json</code> store schema or{' '}
          <code className="text-emerald-600 font-mono">.csv</code> menu list tables
        </p>

        {fileName && (
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs rounded-lg font-mono">
            <FileText className="w-3.5 h-3.5 text-emerald-500" />
            {fileName}
          </div>
        )}
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errors.length > 0 && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 rounded-xl text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-rose-900 dark:text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>Import failed ({errors.length} problems found):</span>
          </div>
          <ul className="list-disc pl-6 space-y-1 text-[11px] font-mono">
            {errors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
