import React from 'react';
import { RotateCcw } from 'lucide-react';

/** Shown above the lesson when words are due: one tap opens the review. */
export const ReviewReminder: React.FC<{ count: number; onStart: () => void }> = ({ count, onStart }) => (
  <div className="w-full max-w-2xl mx-auto mb-4 flex items-center gap-3 p-3 rounded-2xl border border-violet-200 bg-violet-50/70">
    <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
      <RotateCcw className="w-5 h-5" />
    </div>
    <div className="flex-1 min-w-0">
      <div className="text-sm font-extrabold text-violet-900">{count} ta soʻzni takrorlash vaqti keldi</div>
      <div className="text-xs text-violet-700/80">Bir necha daqiqa: soʻzlar esdan chiqmasin</div>
    </div>
    <button
      onClick={onStart}
      className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shrink-0 cursor-pointer"
    >
      Takrorlash
    </button>
  </div>
);
