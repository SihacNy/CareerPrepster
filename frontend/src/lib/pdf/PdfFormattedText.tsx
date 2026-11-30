"use client";

import React from "react";
import { Link, Text } from "@react-pdf/renderer";
import { stripMarkdown, sanitizePdfText } from "@/lib/formatText";

interface PdfFormattedTextProps {
  text?: string | null;
  style?: any;
  linkStyle?: any;
}

const defaultLinkStyle = {
  color: "#0284C7",
  textDecoration: "underline" as const,
};

/**
 * Renders text inside a @react-pdf/renderer <Text> element,
 * converting markdown links [text](url) and raw URLs (https://...)
 * into clickable PDF hyperlinks.
 */
export function PdfFormattedText({
  text,
  style,
  linkStyle,
}: PdfFormattedTextProps) {
  if (!text) return null;

  // Split on markdown links [text](url) and raw URLs
  const regex = /(\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g;
  const parts = text.split(regex);

  const appliedLinkStyle = linkStyle ? [defaultLinkStyle, linkStyle] : defaultLinkStyle;

  return (
    <Text style={style}>
      {parts.map((part, index) => {
        if (!part) return null;

        // Markdown Link [text](url)
        const mdMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (mdMatch) {
          const [, linkText, rawHref] = mdMatch;
          const safeHref =
            /^https?:\/\//i.test(rawHref) || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")
              ? rawHref
              : `https://${rawHref}`;

          return (
            <Link key={index} src={safeHref} style={appliedLinkStyle}>
              {sanitizePdfText(stripMarkdown(linkText))}
            </Link>
          );
        }

        // Raw URL
        if (/^https?:\/\//i.test(part)) {
          return (
            <Link key={index} src={part} style={appliedLinkStyle}>
              {sanitizePdfText(part)}
            </Link>
          );
        }

        // Standard text chunk (markdown stripped, unicode glyphs sanitized)
        return (
          <React.Fragment key={index}>
            {sanitizePdfText(stripMarkdown(part))}
          </React.Fragment>
        );
      })}
    </Text>
  );
}
