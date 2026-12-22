'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Imported résumés and the visual editor also store free text ("2020", "Jan 2020"). */
function parseMonth(value) {
  const [, year, month] = /^(\d{4})(?:-(\d{1,2}))?/.exec(value || "") || [];
  const monthIdx = month ? parseInt(month) - 1 : null;
  return {
    year: year ? parseInt(year) : null,
    monthIdx: MONTHS[monthIdx] ? monthIdx : null,
  };
}

export function MonthPicker({
  value,
  onChange,
  placeholder = "Select month",
  disabled = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const currentYear = new Date().getFullYear();
  const { year: valueYear, monthIdx: selectedMonth } = parseMonth(value);
  const [selectedYear, setSelectedYear] = useState(valueYear ?? currentYear);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Sync year display when value changes externally
  useEffect(() => {
    if (valueYear) setSelectedYear(valueYear);
  }, [valueYear]);

  const handleMonthClick = (monthIdx) => {
    const monthStr = (monthIdx + 1).toString().padStart(2, "0");
    onChange(`${selectedYear}-${monthStr}`);
    setIsOpen(false);
  };

  const displayValue = selectedMonth !== null ? `${MONTHS[selectedMonth]} ${valueYear}` : value || "";

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {/* Trigger */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`flex items-center gap-2 w-full px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer transition-all select-none
          bg-white dark:bg-[#111128]
          text-slate-900 dark:text-white
          ${isOpen
            ? "ring-2 ring-violet-500/20 dark:ring-violet-500/25 border-violet-400 dark:border-violet-500/50"
            : "border-slate-200 dark:border-white/[0.09] hover:border-violet-300 dark:hover:border-violet-500/30"}
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <CalendarIcon className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
        <span className={`flex-1 truncate ${!value ? "text-slate-400 dark:text-slate-500" : ""}`}>
          {displayValue || placeholder}
        </span>
        {value && !disabled && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange(""); }}
            className="p-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-400 dark:text-slate-500 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="absolute z-50 top-full left-0 mt-2 w-64 p-4 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#16163a] shadow-xl shadow-black/10 dark:shadow-black/40"
          >
            {/* Year selector */}
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => setSelectedYear((y) => y - 1)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-500 dark:text-slate-400 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                {selectedYear}
              </span>
              <button
                type="button"
                onClick={() => setSelectedYear((y) => y + 1)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-500 dark:text-slate-400 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Month grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {MONTHS.map((month, idx) => {
                const isSelected =
                  selectedMonth === idx && valueYear === selectedYear;
                const isToday =
                  new Date().getMonth() === idx && new Date().getFullYear() === selectedYear;
                return (
                  <button
                    key={month}
                    type="button"
                    onClick={() => handleMonthClick(idx)}
                    className={`py-2 text-[12px] font-medium rounded-lg transition-all ${
                      isSelected
                        ? "bg-violet-600 text-white shadow-sm shadow-violet-500/25"
                        : isToday
                        ? "bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/20"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.07]"
                    }`}
                  >
                    {month}
                  </button>
                );
              })}
            </div>

            {/* Today shortcut */}
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/[0.06] flex justify-center">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setSelectedYear(now.getFullYear());
                  handleMonthClick(now.getMonth());
                }}
                className="text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400 hover:opacity-70 transition-opacity"
              >
                Today
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
