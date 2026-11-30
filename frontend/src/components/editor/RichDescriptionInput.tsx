"use client";

import React, { useRef, useState, useEffect } from "react";
import { Link2, Sparkles, Check, X, Bold, Italic, Unlink, ExternalLink } from "lucide-react";

interface RichDescriptionInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  rows?: number;
  onRefineWithAI?: () => void;
  className?: string;
}

export function RichDescriptionInput({
  label,
  value,
  onChange,
  placeholder = "Brief 1-2 sentence overview...",
  rows = 2,
  onRefineWithAI,
  className = "",
}: RichDescriptionInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);

  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [selectionRange, setSelectionRange] = useState<{
    start: number;
    end: number;
    isExistingLink: boolean;
  } | null>(null);

  // Focus URL input when dialog opens
  useEffect(() => {
    if (isLinkDialogOpen) {
      setTimeout(() => {
        urlInputRef.current?.focus();
        urlInputRef.current?.select();
      }, 50);
    }
  }, [isLinkDialogOpen]);

  // Open the link creation dialog with current selection
  const openLinkDialog = () => {
    const el = textareaRef.current;
    const start = el ? el.selectionStart : 0;
    const end = el ? el.selectionEnd : 0;
    const selected = el && start !== end ? value.slice(start, end).trim() : "";

    // Check if user selected an existing markdown link: [text](url)
    const existingLinkMatch = selected.match(/^\[([^\]]+)\]\(([^)]+)\)$/);

    if (existingLinkMatch) {
      setLinkText(existingLinkMatch[1]);
      setLinkUrl(existingLinkMatch[2]);
      setSelectionRange({ start, end, isExistingLink: true });
    } else if (/^https?:\/\//i.test(selected) || /^www\./i.test(selected)) {
      // User selected a raw URL
      const fullUrl = selected.startsWith("www.") ? `https://${selected}` : selected;
      setLinkUrl(fullUrl);
      setLinkText(selected);
      setSelectionRange({ start, end, isExistingLink: false });
    } else {
      // User selected words
      setLinkText(selected);
      setLinkUrl("");
      setSelectionRange({ start, end, isExistingLink: false });
    }

    setIsLinkDialogOpen(true);
  };

  // Apply the link to the textarea
  const handleApplyLink = () => {
    if (!linkUrl.trim()) return;

    let cleanUrl = linkUrl.trim();
    if (
      !/^https?:\/\//i.test(cleanUrl) &&
      !cleanUrl.startsWith("mailto:") &&
      !cleanUrl.startsWith("tel:")
    ) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const displayText = linkText.trim() || cleanUrl;
    const markdown = `[${displayText}](${cleanUrl})`;

    const start = selectionRange ? selectionRange.start : (textareaRef.current?.selectionStart ?? value.length);
    const end = selectionRange ? selectionRange.end : (textareaRef.current?.selectionEnd ?? value.length);

    const nextValue = value.slice(0, start) + markdown + value.slice(end);
    onChange(nextValue);
    setIsLinkDialogOpen(false);
    setLinkUrl("");
    setLinkText("");
    setSelectionRange(null);

    // Refocus textarea and place cursor after inserted link
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        const cursorPosition = start + markdown.length;
        textareaRef.current.setSelectionRange(cursorPosition, cursorPosition);
      }
    }, 50);
  };

  // Remove existing link and keep display text
  const handleRemoveLink = () => {
    if (!selectionRange) return;
    const start = selectionRange.start;
    const end = selectionRange.end;
    const nextValue = value.slice(0, start) + (linkText.trim() || "") + value.slice(end);
    onChange(nextValue);
    setIsLinkDialogOpen(false);
    setLinkUrl("");
    setLinkText("");
    setSelectionRange(null);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        const cursorPosition = start + (linkText.trim().length);
        textareaRef.current.setSelectionRange(cursorPosition, cursorPosition);
      }
    }, 50);
  };

  // Format Bold/Italic
  const handleApplyFormat = (wrapper: "**" | "*") => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);

    if (!selected) {
      // Insert placeholder
      const placeholderText = wrapper === "**" ? "bold text" : "italic text";
      const formatted = `${wrapper}${placeholderText}${wrapper}`;
      const nextValue = value.slice(0, start) + formatted + value.slice(end);
      onChange(nextValue);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start + wrapper.length, start + wrapper.length + placeholderText.length);
      }, 50);
      return;
    }

    // Toggle formatting if already wrapped
    if (selected.startsWith(wrapper) && selected.endsWith(wrapper) && selected.length >= wrapper.length * 2) {
      const unwrapped = selected.slice(wrapper.length, -wrapper.length);
      const nextValue = value.slice(0, start) + unwrapped + value.slice(end);
      onChange(nextValue);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start, start + unwrapped.length);
      }, 50);
    } else {
      const formatted = `${wrapper}${selected}${wrapper}`;
      const nextValue = value.slice(0, start) + formatted + value.slice(end);
      onChange(nextValue);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start, start + formatted.length);
      }, 50);
    }
  };

  // Keyboard shortcut handler
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openLinkDialog();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      handleApplyFormat("**");
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "i") {
      e.preventDefault();
      handleApplyFormat("*");
    }
  };

  // Count links in text for visual indicator
  const linkMatches = value.match(/\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s<]+/g) || [];

  return (
    <div className={`space-y-1.5 ${className}`}>
      {/* Header with Title and Formatting Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <label className="block text-xs sm:text-[13px] font-semibold text-slate-700">
          {label}
        </label>

        <div className="flex items-center gap-1">
          {/* Quick Formatting Toolbar */}
          <div className="inline-flex items-center bg-slate-100/80 p-0.5 rounded-lg border border-slate-200/60 shadow-2xs">
            <button
              type="button"
              onClick={() => handleApplyFormat("**")}
              className="p-1 text-slate-600 hover:text-slate-900 hover:bg-white rounded transition-colors text-xs font-bold w-6 h-6 flex items-center justify-center cursor-pointer"
              title="Bold (Ctrl+B)"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleApplyFormat("*")}
              className="p-1 text-slate-600 hover:text-slate-900 hover:bg-white rounded transition-colors text-xs italic w-6 h-6 flex items-center justify-center cursor-pointer"
              title="Italic (Ctrl+I)"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={openLinkDialog}
              className={`p-1 rounded transition-colors text-xs flex items-center gap-1 px-1.5 h-6 cursor-pointer font-medium ${
                isLinkDialogOpen
                  ? "bg-sky-600 text-white"
                  : "text-sky-700 hover:text-sky-900 hover:bg-white"
              }`}
              title="Add link to selection (Ctrl+K)"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span className="text-[11px] font-semibold">Link</span>
            </button>
          </div>

          {/* Refine with AI button */}
          {onRefineWithAI && (
            <button
              type="button"
              onClick={onRefineWithAI}
              className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-sky-700 bg-white hover:bg-sky-600 hover:text-white border border-sky-200 hover:border-sky-600 transition-colors shadow-2xs cursor-pointer"
              title="Refine summary with AI"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              <span>Refine with AI</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Link Dialog / Popover */}
      {isLinkDialogOpen && (
        <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-3 shadow-md animate-in fade-in zoom-in-95 duration-150 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <Link2 className="w-3.5 h-3.5 text-sky-600" />
              <span>{selectionRange?.isExistingLink ? "Edit Link" : "Make Selection a Link"}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsLinkDialogOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Link URL <span className="text-rose-500">*</span>
              </label>
              <input
                ref={urlInputRef}
                type="text"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyLink();
                  } else if (e.key === "Escape") {
                    setIsLinkDialogOpen(false);
                  }
                }}
                placeholder="e.g. https://www.khmerocr.online/"
                className="w-full text-xs text-slate-900 bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 shadow-2xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Display Text
              </label>
              <input
                type="text"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyLink();
                  } else if (e.key === "Escape") {
                    setIsLinkDialogOpen(false);
                  }
                }}
                placeholder="Words to display (e.g. Khmer OCR)"
                className="w-full text-xs text-slate-900 bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 shadow-2xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <span>Tip: Press</span>
              <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono text-slate-600">Enter</kbd>
              <span>to insert link</span>
            </div>

            <div className="flex items-center gap-1.5">
              {selectionRange?.isExistingLink && (
                <button
                  type="button"
                  onClick={handleRemoveLink}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors inline-flex items-center gap-1 cursor-pointer"
                  title="Remove link syntax and keep text"
                >
                  <Unlink className="w-3 h-3" />
                  <span>Unlink</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsLinkDialogOpen(false)}
                className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleApplyLink}
                disabled={!linkUrl.trim()}
                className="px-3 py-1 rounded-md text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1 shadow-2xs cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{selectionRange?.isExistingLink ? "Update Link" : "Add Link"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Textarea */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full text-sm text-slate-900 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 shadow-2xs transition-colors resize-y min-h-[64px]"
        />
      </div>

      {/* Active links indicator */}
      {linkMatches.length > 0 && (
        <div className="flex items-center justify-end text-[11px] px-1">
          <span className="inline-flex items-center gap-1 text-sky-600 font-medium">
            <ExternalLink className="w-3 h-3" />
            <span>{linkMatches.length} {linkMatches.length === 1 ? "link" : "links"} in summary</span>
          </span>
        </div>
      )}
    </div>
  );
}
