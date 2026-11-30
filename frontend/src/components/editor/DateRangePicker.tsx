"use client";

import React, { useState, useRef, useEffect } from "react";
import { Calendar, ChevronDown, Edit3, ListFilter } from "lucide-react";

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onIsCurrentChange?: (isCurrent: boolean) => void;
  startLabel?: string;
  endLabel?: string;
  singleDateLabel?: string;
  currentLabel?: string;
  showCurrentCheckbox?: boolean;
  allowSingleDate?: boolean;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));

// Generate years from +6 years in the future down to 35 years in the past
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 42 }, (_, i) => String(currentYear + 6 - i));

function parseDateString(str: string): { month: string; day: string; year: string } {
  if (!str) return { month: "", day: "", year: "" };
  const trimmed = str.trim();
  if (trimmed.toLowerCase() === "present") {
    return { month: "", day: "", year: "" };
  }

  // Tokenize removing commas
  const tokens = trimmed.replace(/,/g, " ").split(/\s+/).filter(Boolean);

  let month = "";
  let day = "";
  let year = "";

  for (const token of tokens) {
    const matchedMonth = MONTHS.find(
      (m) => m.toLowerCase() === token.toLowerCase() || token.toLowerCase().startsWith(m.toLowerCase())
    );
    if (matchedMonth && !month) {
      month = matchedMonth;
      continue;
    }
    if (/^\d{4}$/.test(token) && !year) {
      year = token;
      continue;
    }
    if (/^([1-9]|[12]\d|3[01])$/.test(token) && !day) {
      day = token;
      continue;
    }
  }

  return { month, day, year };
}

function buildDateString(month: string, day: string, year: string): string {
  const parts: string[] = [];
  if (month) parts.push(month);
  if (day) parts.push(day);
  if (year) {
    if (parts.length > 0 && day) {
      return `${parts.join(" ")}, ${year}`;
    } else if (parts.length > 0) {
      return `${parts.join(" ")} ${year}`;
    }
    return year;
  }
  return parts.join(" ");
}

interface CustomDropdownProps {
  value: string;
  options: string[];
  placeholder: string;
  onChange: (val: string) => void;
  className?: string;
}

function CustomDropdown({ value, options, placeholder, onChange, className }: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative w-full ${className || ""}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full h-[42px] flex items-center justify-between text-sm text-slate-900 bg-white border border-slate-200 rounded-xl px-3 outline-none hover:border-slate-300 focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 shadow-2xs transition-colors"
        aria-expanded={isOpen}
      >
        <span className={value ? "font-medium text-slate-900 truncate" : "text-slate-400 truncate"}>
          {value || placeholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-slate-400 transition-transform duration-150 ml-1 ${
            isOpen ? "rotate-180 text-sky-600" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto z-50 py-1.5 scrollbar-thin scrollbar-thumb-slate-200">
          <div
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
            className="px-3 py-1.5 text-xs text-slate-400 hover:bg-slate-50 cursor-pointer italic"
          >
            Clear
          </div>
          {options.map((opt) => (
            <div
              key={opt}
              onClick={() => {
                onChange(opt);
                setIsOpen(false);
              }}
              className={`px-3 py-1.5 text-sm cursor-pointer hover:bg-sky-50 hover:text-sky-700 transition-colors ${
                opt === value ? "bg-sky-50 text-sky-700 font-semibold" : "text-slate-700"
              }`}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DateRangePicker({
  startDate,
  endDate,
  isCurrent = false,
  onStartDateChange,
  onEndDateChange,
  onIsCurrentChange,
  startLabel = "Start Date",
  endLabel = "End Date",
  singleDateLabel = "Date",
  currentLabel = "I currently work here",
  showCurrentCheckbox = true,
  allowSingleDate = true,
}: DateRangePickerProps) {
  // Determine if single date is active based on state or if endDate is empty while startDate has value
  const [isSingleDate, setIsSingleDate] = useState<boolean>(() => {
    if (!allowSingleDate) return false;
    // If startDate has a value and endDate is empty and not current, default to single date
    return Boolean(startDate && !endDate && !isCurrent);
  });

  // Determine if manual freeform text is enabled
  const [isManualText, setIsManualText] = useState<boolean>(() => {
    // If text contains non-standard characters like dashes or words
    if (startDate && startDate.includes("–")) return true;
    if (startDate && startDate.includes("-") && !startDate.includes("20")) return true;
    return false;
  });

  const parsedStart = parseDateString(startDate);
  const parsedEnd = parseDateString(endDate);

  const effectiveIsCurrent = Boolean(
    isCurrent || (endDate && endDate.trim().toLowerCase() === "present")
  );

  const handleStartMonthChange = (newMonth: string) => {
    const y = parsedStart.year || String(currentYear);
    onStartDateChange(buildDateString(newMonth, parsedStart.day, y));
  };

  const handleStartDayChange = (newDay: string) => {
    const m = parsedStart.month;
    const y = parsedStart.year || String(currentYear);
    onStartDateChange(buildDateString(m, newDay, y));
  };

  const handleStartYearChange = (newYear: string) => {
    onStartDateChange(buildDateString(parsedStart.month, parsedStart.day, newYear));
  };

  const handleEndMonthChange = (newMonth: string) => {
    const y = parsedEnd.year || String(currentYear);
    onEndDateChange(buildDateString(newMonth, parsedEnd.day, y));
  };

  const handleEndDayChange = (newDay: string) => {
    const m = parsedEnd.month;
    const y = parsedEnd.year || String(currentYear);
    onEndDateChange(buildDateString(m, newDay, y));
  };

  const handleEndYearChange = (newYear: string) => {
    onEndDateChange(buildDateString(parsedEnd.month, parsedEnd.day, newYear));
  };

  const handleToggleCurrent = () => {
    if (!onIsCurrentChange) return;
    const nextCurrent = !effectiveIsCurrent;
    onIsCurrentChange(nextCurrent);
    if (nextCurrent) {
      onEndDateChange("Present");
    } else {
      onEndDateChange(`${MONTHS[new Date().getMonth()]} ${currentYear}`);
    }
  };

  const handleModeChange = (single: boolean) => {
    setIsSingleDate(single);
    if (single) {
      if (!startDate && endDate) {
        onStartDateChange(endDate);
      }
      onEndDateChange("");
      if (onIsCurrentChange) onIsCurrentChange(false);
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Top Header Controls: Label & Mode Switches */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs sm:text-[13px] font-semibold text-slate-700 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>{isSingleDate ? singleDateLabel : "Date Range"}</span>
        </label>

        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
          {allowSingleDate && (
            <>
              <button
                type="button"
                onClick={() => handleModeChange(false)}
                className={`px-2 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  !isSingleDate
                    ? "bg-white text-slate-800 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Date Range
              </button>
              <button
                type="button"
                onClick={() => handleModeChange(true)}
                className={`px-2 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  isSingleDate
                    ? "bg-white text-slate-800 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Single Date
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsManualText((prev) => !prev)}
            className={`px-2 py-1 rounded-md font-medium transition-all cursor-pointer flex items-center gap-1 ${
              isManualText
                ? "bg-sky-50 text-sky-700 shadow-xs font-semibold"
                : "text-slate-500 hover:text-slate-700"
            }`}
            title={isManualText ? "Switch to dropdown picker" : "Type exact date or custom format freely"}
          >
            {isManualText ? (
              <>
                <ListFilter className="w-3 h-3" />
                <span>Dropdowns</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3 h-3" />
                <span>Type exact</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Date Pickers UI */}
      {isManualText ? (
        /* Manual Exact Freeform Text Inputs */
        <div className={`grid gap-4 ${isSingleDate ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
          <div className="flex flex-col">
            <label className="text-xs font-medium text-slate-600 mb-1.5">
              {isSingleDate ? singleDateLabel : startLabel}
            </label>
            <input
              type="text"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              placeholder={isSingleDate ? "e.g. Jan 15, 2026 or Jan 10 – 25, 2026" : "e.g. Jan 10, 2026"}
              className="w-full h-[42px] text-sm text-slate-900 bg-white border border-slate-200 rounded-xl px-3.5 outline-none hover:border-slate-300 focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 shadow-2xs transition-colors"
            />
          </div>

          {!isSingleDate && (
            <div className="flex flex-col">
              <label className="text-xs font-medium text-slate-600 mb-1.5">
                {endLabel}
              </label>
              <input
                type="text"
                value={effectiveIsCurrent ? "Present" : endDate}
                disabled={effectiveIsCurrent}
                onChange={(e) => onEndDateChange(e.target.value)}
                placeholder="e.g. Jan 25, 2026"
                className="w-full h-[42px] text-sm text-slate-900 bg-white border border-slate-200 rounded-xl px-3.5 outline-none hover:border-slate-300 focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 shadow-2xs transition-colors disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>
          )}
        </div>
      ) : (
        /* Dropdown Selectors */
        <div className={`grid gap-4 ${isSingleDate ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
          {/* Start Date UI */}
          <div className="flex flex-col">
            <label className="text-xs font-medium text-slate-600 mb-1.5">
              {isSingleDate ? singleDateLabel : startLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <CustomDropdown
                value={parsedStart.month}
                options={MONTHS}
                placeholder="Month"
                onChange={handleStartMonthChange}
              />
              <CustomDropdown
                value={parsedStart.day}
                options={DAYS}
                placeholder="Day"
                onChange={handleStartDayChange}
              />
              <CustomDropdown
                value={parsedStart.year}
                options={YEARS}
                placeholder="Year"
                onChange={handleStartYearChange}
              />
            </div>
          </div>

          {/* End Date UI (only when range mode) */}
          {!isSingleDate && (
            <div className="flex flex-col">
              <label className="text-xs font-medium text-slate-600 mb-1.5">
                {endLabel}
              </label>

              {effectiveIsCurrent ? (
                <div className="w-full h-[42px] text-sm font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 flex items-center shadow-2xs">
                  <span>Present (Ongoing)</span>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <CustomDropdown
                    value={parsedEnd.month}
                    options={MONTHS}
                    placeholder="Month"
                    onChange={handleEndMonthChange}
                  />
                  <CustomDropdown
                    value={parsedEnd.day}
                    options={DAYS}
                    placeholder="Day"
                    onChange={handleEndDayChange}
                  />
                  <CustomDropdown
                    value={parsedEnd.year}
                    options={YEARS}
                    placeholder="Year"
                    onChange={handleEndYearChange}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* "I currently work here / Currently enrolled" Checkbox (only when range mode) */}
      {!isSingleDate && showCurrentCheckbox && onIsCurrentChange && (
        <div className="pt-1">
          <button
            type="button"
            onClick={handleToggleCurrent}
            className="group flex items-center space-x-2 text-xs sm:text-[13px] font-medium text-slate-700 hover:text-slate-900 transition-colors select-none focus:outline-none cursor-pointer"
          >
            <span
              className={`w-4 h-4 rounded flex items-center justify-center transition-all flex-shrink-0 ${
                effectiveIsCurrent
                  ? "bg-sky-600 text-white animate-checkmark-pop shadow-xs"
                  : "border border-slate-300 bg-white group-hover:border-slate-400"
              }`}
            >
              {effectiveIsCurrent && (
                <svg
                  className="w-3 h-3 text-white animate-checkmark-draw"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
            <span>{currentLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
}
