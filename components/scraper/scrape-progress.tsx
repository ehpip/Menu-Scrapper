'use client';

import React from 'react';
import { CheckCircle2, Loader2, Circle } from 'lucide-react';

interface ScrapeProgressProps {
  currentStep: number; // 0 to 4
}

const STEPS = [
  'Connecting to GoFood page',
  'Reading restaurant information',
  'Extracting menu items and categories',
  'Normalizing prices and currency formats',
  'Preparing interactive preview',
];

export const ScrapeProgress: React.FC<ScrapeProgressProps> = ({ currentStep }) => {
  return (
    <div className="bg-slate-900 text-white rounded-xl p-6 border border-slate-800 shadow-xl my-4">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
          <h3 className="font-semibold text-slate-100 text-base">Extracting GoFood Menu Data...</h3>
        </div>
        <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-800/50">
          Step {Math.min(currentStep + 1, 5)} of 5
        </span>
      </div>

      <div className="space-y-3">
        {STEPS.map((stepText, index) => {
          const isDone = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <div key={index} className="flex items-center gap-3 text-sm">
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-600 shrink-0" />
              )}
              <span
                className={
                  isDone
                    ? 'text-slate-300 line-through/60'
                    : isCurrent
                    ? 'text-amber-300 font-medium'
                    : 'text-slate-500'
                }
              >
                {stepText}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
