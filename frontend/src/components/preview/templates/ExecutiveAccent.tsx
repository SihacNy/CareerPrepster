"use client";

import React from "react";
import { CVData, getSectionItems, getBulletTexts } from "@/types/cv";
import { FormattedText, ensureUrlProtocol, formatDateRange } from "@/lib/formatText";

interface TemplateProps {
  data: CVData;
}

function BulletList({ bullets, sectionType }: { bullets: string[]; sectionType?: string }) {
  const validBullets = (bullets || []).filter((b) => typeof b === "string" && b.trim().length > 0);
  if (validBullets.length === 0) return null;

  const isTwoColumn = sectionType === "EDUCATION" && validBullets.length >= 4;

  if (isTwoColumn) {
    const mid = Math.ceil(validBullets.length / 2);
    const left = validBullets.slice(0, mid);
    const right = validBullets.slice(mid);

    return (
      <div className="grid grid-cols-2 gap-x-6 mt-1">
        <ul className="list-disc ml-4 space-y-0.5 text-[11.5px] text-slate-600 leading-relaxed">
          {left.map((b, i) => (
            <li key={i}>
              <FormattedText text={b} />
            </li>
          ))}
        </ul>
        <ul className="list-disc ml-4 space-y-0.5 text-[11.5px] text-slate-600 leading-relaxed">
          {right.map((b, i) => (
            <li key={i + mid}>
              <FormattedText text={b} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ul className="list-disc ml-4 mt-1 space-y-0.5 text-[11.5px] text-slate-600 leading-relaxed">
      {validBullets.map((b, i) => (
        <li key={i}>
          <FormattedText text={b} />
        </li>
      ))}
    </ul>
  );
}

export function ExecutiveAccent({ data }: TemplateProps) {
  const { personalInfo } = data;
  const accentColor = data.accentColor || "#1d58ba";
  const photoUrl = personalInfo.photoUrl;
  const education = getSectionItems(data, "EDUCATION");
  const experience = getSectionItems(data, "EXPERIENCE");
  const projects = getSectionItems(data, "PROJECTS");
  const customSections = (data.sections || []).filter(
    (s) => s.sectionType === "CUSTOM" && s.isVisible !== false && s.items && s.items.length > 0
  );
  const skillGroups =
    data.skillGroups && data.skillGroups.length > 0
      ? data.skillGroups
      : data.skills || [];

  const initials = personalInfo.fullName
    ? personalInfo.fullName
        .split(" ")
        .map((n) => n[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "CV";

  // Build clean contact items list with pipe separators (all in unified sans-serif)
  const contactEntries: { text: string; href?: string }[] = [
    personalInfo.email ? { text: personalInfo.email, href: `mailto:${personalInfo.email}` } : null,
    personalInfo.phone ? { text: personalInfo.phone, href: `tel:${personalInfo.phone}` } : null,
    personalInfo.location ? { text: personalInfo.location } : null,
    personalInfo.linkedinUrl ? { text: personalInfo.linkedinUrl.replace(/^https?:\/\/(www\.)?/, ""), href: ensureUrlProtocol(personalInfo.linkedinUrl) } : null,
    personalInfo.portfolioUrl ? { text: personalInfo.portfolioUrl.replace(/^https?:\/\/(www\.)?/, ""), href: ensureUrlProtocol(personalInfo.portfolioUrl) } : null,
    personalInfo.githubUrl ? { text: personalInfo.githubUrl.replace(/^https?:\/\/(www\.)?/, ""), href: ensureUrlProtocol(personalInfo.githubUrl) } : null,
  ].filter(Boolean) as { text: string; href?: string }[];

  return (
    <div className="w-full bg-white text-slate-900 p-8 sm:p-10 font-sans leading-normal text-[12px] shadow-sm max-w-[794px] mx-auto min-h-[1123px]">
      {/* ========================================================================= */}
      {/* HEADER: Circular Photo with Accent Border + Name & Pipe Contact Info     */}
      {/* ========================================================================= */}
      <header className="flex flex-row items-center gap-6 pb-2">
        {/* Circular Profile Photo with Thick Accent Border */}
        <div className="flex-shrink-0">
          {photoUrl ? (
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-[4px] shadow-sm flex-shrink-0 bg-slate-100"
              style={{ borderColor: accentColor }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl}
                alt={personalInfo.fullName || "Profile Photo"}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-50 border-[4px] flex items-center justify-center font-bold text-2xl shadow-sm flex-shrink-0"
              style={{ borderColor: accentColor, color: accentColor }}
            >
              {initials}
            </div>
          )}
        </div>

        {/* Right Info: Name + Underline Rule + Pipe Contact Bar */}
        <div className="flex-1 min-w-0">
          <h1
            className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wide leading-tight"
            style={{ color: accentColor }}
          >
            {personalInfo.fullName || "Richard Sanchez"}
          </h1>

          {data.targetRole && (
            <div className="text-[12px] font-semibold text-slate-700 uppercase tracking-wider mt-0.5">
              {data.targetRole}
            </div>
          )}

          {/* Thin horizontal line beneath name - consistent with section lines */}
          <div
            className="w-full h-[2px] mt-2 mb-2.5"
            style={{ backgroundColor: accentColor }}
          />

          {/* Pipe-separated contact items in unified sans-serif */}
          {contactEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-600 font-medium">
              {contactEntries.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <span className="text-slate-400 font-normal select-none">|</span>
                  )}
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-sky-600 underline transition-colors cursor-pointer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.text}
                    </a>
                  ) : (
                    <span>{item.text}</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* ========================================================================= */}
      {/* PROFILE SUMMARY                                                           */}
      {/* ========================================================================= */}
      {personalInfo.summary && (
        <section className="mt-4">
          <div className="flex items-center gap-3 mb-2.5">
            <h2
              className="text-[12.5px] font-bold uppercase tracking-wider whitespace-nowrap"
              style={{ color: accentColor }}
            >
              PROFILE SUMMARY
            </h2>
            <div
              className="flex-1 h-[2px]"
              style={{ backgroundColor: accentColor }}
            />
          </div>
          <p className="text-[11.5px] text-slate-600 leading-relaxed text-justify">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* ========================================================================= */}
      {/* EDUCATION                                                                 */}
      {/* ========================================================================= */}
      {education && education.length > 0 && (
        <section className="mt-5">
          <div className="flex items-center gap-3 mb-2.5">
            <h2
              className="text-[12.5px] font-bold uppercase tracking-wider whitespace-nowrap"
              style={{ color: accentColor }}
            >
              EDUCATION
            </h2>
            <div
              className="flex-1 h-[2px]"
              style={{ backgroundColor: accentColor }}
            />
          </div>

          <div className="space-y-3">
            {education.map((edu) => {
              const bullets = getBulletTexts(edu.bulletPoints);
              const dateStr = formatDateRange(edu.startDate, edu.isCurrent ? "PRESENT" : edu.endDate).toUpperCase();
              const institution = edu.subtitle || (edu as any).institution;
              const degree = edu.title || (edu as any).degree;
              const mainTitle = institution || degree || "";
              const subTitle = institution && degree ? degree : "";

              return (
                <div key={edu.id}>
                  {/* Top Line: Institution on left, Italic colored date on right */}
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[12.5px] text-slate-800">
                      <span>{mainTitle}</span>
                      {edu.location && (
                        <span className="text-slate-500 font-normal text-[11px] ml-1.5">
                          ({edu.location})
                        </span>
                      )}
                      {!subTitle && edu.gpa && (
                        <span className="text-slate-500 font-normal text-[11px] ml-1.5">
                          • GPA: {edu.gpa}
                        </span>
                      )}
                    </span>
                    {dateStr && (
                      <span
                        className="text-[11.5px] italic font-semibold whitespace-nowrap ml-2"
                        style={{ color: accentColor }}
                      >
                        {dateStr}
                      </span>
                    )}
                  </div>

                  {/* Subtitle: Degree / Major */}
                  {subTitle && (
                    <div className="text-[11.5px] font-medium text-slate-700 mt-0.5">
                      <span>{subTitle}</span>
                      {edu.gpa && (
                        <span className="text-slate-500 font-normal text-[11px] ml-1.5">
                          • GPA: {edu.gpa}
                        </span>
                      )}
                    </div>
                  )}

                  <BulletList bullets={bullets} sectionType="EDUCATION" />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* WORK EXPERIENCE                                                           */}
      {/* ========================================================================= */}
      {experience && experience.length > 0 && (
        <section className="mt-5">
          <div className="flex items-center gap-3 mb-2.5">
            <h2
              className="text-[12.5px] font-bold uppercase tracking-wider whitespace-nowrap"
              style={{ color: accentColor }}
            >
              WORK EXPERIENCE
            </h2>
            <div
              className="flex-1 h-[2px]"
              style={{ backgroundColor: accentColor }}
            />
          </div>

          <div className="space-y-3.5">
            {experience.map((exp) => {
              const bullets = getBulletTexts(exp.bulletPoints);
              const dateStr = formatDateRange(exp.startDate, exp.isCurrent ? "PRESENT" : exp.endDate).toUpperCase();

              const company = exp.subtitle || (exp as any).company;
              const role = exp.title || (exp as any).role;
              const mainTitle = company || role || "";
              const subTitle = company && role ? role : "";

              return (
                <div key={exp.id}>
                  {/* Top Line: Company / Organization on left, Italic colored date on right */}
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[12.5px] text-slate-800">
                      <span>{mainTitle}</span>
                      {exp.location && (
                        <span className="text-slate-500 font-normal text-[11px] ml-1.5">
                          ({exp.location})
                        </span>
                      )}
                    </span>
                    {dateStr && (
                      <span
                        className="text-[11.5px] italic font-semibold whitespace-nowrap ml-2"
                        style={{ color: accentColor }}
                      >
                        {dateStr}
                      </span>
                    )}
                  </div>

                  {/* Subtitle: Role / Position */}
                  {subTitle && (
                    <div className="text-[11.5px] font-medium text-slate-700 mt-0.5">
                      <span>{subTitle}</span>
                    </div>
                  )}
                  {exp.description && exp.description.trim() && (
                    <p className="mt-1 text-slate-600 text-[11.5px] leading-relaxed text-justify">
                      <FormattedText text={exp.description} />
                    </p>
                  )}

                  <BulletList bullets={bullets} sectionType="EXPERIENCE" />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* KEY PROJECTS                                                              */}
      {/* ========================================================================= */}
      {projects && projects.length > 0 && (
        <section className="mt-5">
          <div className="flex items-center gap-3 mb-2.5">
            <h2
              className="text-[12.5px] font-bold uppercase tracking-wider whitespace-nowrap"
              style={{ color: accentColor }}
            >
              KEY PROJECTS
            </h2>
            <div
              className="flex-1 h-[2px]"
              style={{ backgroundColor: accentColor }}
            />
          </div>

          <div className="space-y-3">
            {projects.map((proj) => {
              const bullets = getBulletTexts(proj.bulletPoints);
              const dateStr = formatDateRange(proj.startDate, proj.endDate).toUpperCase();

              return (
                <div key={proj.id}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[12.5px] text-slate-800">
                      <span>{proj.title || (proj as any).name}</span>
                    </span>
                    {dateStr && (
                      <span
                        className="text-[11.5px] italic font-semibold whitespace-nowrap ml-2"
                        style={{ color: accentColor }}
                      >
                        {dateStr}
                      </span>
                    )}
                  </div>

                  {(proj.url || (proj as any).linkUrl) && (
                    <div className="text-[10.5px] text-slate-500 mt-0.5">
                      <a
                        href={ensureUrlProtocol(proj.url || (proj as any).linkUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-600 hover:text-sky-700 underline transition-colors cursor-pointer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {proj.url || (proj as any).linkUrl}
                      </a>
                    </div>
                  )}

                  {proj.description && proj.description.trim() && (
                    <p className="mt-1 text-slate-600 text-[11.5px] leading-relaxed text-justify">
                      <FormattedText text={proj.description} />
                    </p>
                  )}

                  <BulletList bullets={bullets} sectionType="PROJECTS" />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* SKILLS & EXPERTISE                                                        */}
      {/* ========================================================================= */}
      {skillGroups && skillGroups.length > 0 && (
        <section className="mt-5">
          <div className="flex items-center gap-3 mb-2.5">
            <h2
              className="text-[12.5px] font-bold uppercase tracking-wider whitespace-nowrap"
              style={{ color: accentColor }}
            >
              SKILLS &amp; EXPERTISE
            </h2>
            <div
              className="flex-1 h-[2px]"
              style={{ backgroundColor: accentColor }}
            />
          </div>

          <div className="space-y-1.5 text-[11.5px]">
            {skillGroups.map((group) => (
              <div key={group.id} className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-bold text-slate-800 min-w-[140px] flex-shrink-0">
                  {group.categoryName}:
                </span>
                <span className="text-slate-600">
                  {group.skills.join(", ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* CUSTOM SECTIONS                                                           */}
      {/* ========================================================================= */}
      {customSections.map((sec) => (
        <section key={sec.id} className="mt-5">
          <div className="flex items-center gap-3 mb-2.5">
            <h2
              className="text-[12.5px] font-bold uppercase tracking-wider whitespace-nowrap"
              style={{ color: accentColor }}
            >
              {sec.title.toUpperCase()}
            </h2>
            <div
              className="flex-1 h-[2px]"
              style={{ backgroundColor: accentColor }}
            />
          </div>

          <div className="space-y-3">
            {sec.items.map((item) => {
              const bullets = getBulletTexts(item.bulletPoints);
              const dateStr = formatDateRange(item.startDate, item.isCurrent ? "PRESENT" : item.endDate).toUpperCase();
              const contactInfoParts = Array.from(new Set([item.location, item.url].filter(Boolean))) as string[];
              const contactInfoEl = contactInfoParts.length > 0 ? (
                <span className="flex items-baseline gap-0">
                  {contactInfoParts.map((val, i, arr) => {
                    const isUrl = /^https?:\/\//i.test(val) || /^www\./i.test(val);
                    return (
                      <span key={i}>
                        {isUrl ? (
                          <a
                            href={ensureUrlProtocol(val)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-600 hover:text-sky-700 underline transition-colors cursor-pointer"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {val}
                          </a>
                        ) : (
                          val
                        )}
                        {i < arr.length - 1 && <span className="mx-2 text-slate-400">|</span>}
                      </span>
                    );
                  })}
                </span>
              ) : null;

              return (
                <div key={item.id}>
                  <div className="flex justify-between items-baseline font-bold text-slate-800 text-[12.5px]">
                    <span>{item.title}</span>
                    {dateStr ? (
                      <span
                        className="text-[11.5px] italic font-semibold whitespace-nowrap ml-2"
                        style={{ color: accentColor }}
                      >
                        {dateStr}
                      </span>
                    ) : contactInfoEl ? (
                      <span className="text-[11px] font-normal text-slate-500 whitespace-nowrap ml-2">
                        {contactInfoEl}
                      </span>
                    ) : null}
                  </div>
                  {item.subtitle && (
                    <div className="text-slate-600 text-[11px] italic">
                      {item.subtitle}
                    </div>
                  )}
                  {contactInfoEl && dateStr && (
                    <div className="text-slate-500 text-[10.5px]">
                      {contactInfoEl}
                    </div>
                  )}
                  {item.description && item.description.trim() && (
                    <p className="mt-1 text-slate-600 text-[11.5px] leading-relaxed text-justify">
                      <FormattedText text={item.description} />
                    </p>
                  )}
                  <BulletList bullets={bullets} sectionType="CUSTOM" />
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
