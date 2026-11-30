"use client";

import React from "react";
import { CVData, getSectionItems, getBulletTexts } from "@/types/cv";
import { FormattedText, ensureUrlProtocol, formatDateRange } from "@/lib/formatText";

interface TemplateProps {
  data: CVData;
}

export function ClassicAts({ data }: TemplateProps) {
  const { personalInfo } = data;
  const education = getSectionItems(data, "EDUCATION");
  const experience = getSectionItems(data, "EXPERIENCE");
  const projects = getSectionItems(data, "PROJECTS");
  const rawCustomSections = (data.sections || []).filter(
    (s) => s.sectionType === "CUSTOM" && s.isVisible !== false && s.items && s.items.length > 0
  );
  const customSections = [
    ...rawCustomSections.filter((s) => !(s.title || "").toLowerCase().includes("reference")),
    ...rawCustomSections.filter((s) => (s.title || "").toLowerCase().includes("reference")),
  ];
  const skillGroups = data.skillGroups && data.skillGroups.length > 0
    ? data.skillGroups
    : (data.skills || []);

  return (
    <div className="w-full bg-white text-slate-900 p-8 sm:p-10 font-sans leading-normal text-[13px] shadow-sm max-w-[794px] mx-auto min-h-[1123px]">
      {/* Header */}
      <header className="text-center pb-4 border-b border-slate-300">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">
          {personalInfo.fullName || "Your Full Name"}
        </h1>
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2 text-[12px] text-slate-700">
          {personalInfo.phone && (
            <a href={`tel:${personalInfo.phone}`} className="hover:text-sky-600 underline transition-colors cursor-pointer" onClick={(e) => e.stopPropagation()}>
              {personalInfo.phone}
            </a>
          )}
          {personalInfo.phone && personalInfo.email && <span>•</span>}
          {personalInfo.email && (
            <a href={`mailto:${personalInfo.email}`} className="hover:text-sky-600 underline transition-colors cursor-pointer" onClick={(e) => e.stopPropagation()}>
              {personalInfo.email}
            </a>
          )}
          {personalInfo.location && <span>•</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedinUrl && <span>•</span>}
          {personalInfo.linkedinUrl && (
            <a
              href={ensureUrlProtocol(personalInfo.linkedinUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-sky-600 underline transition-colors cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            >
              {personalInfo.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "")}
            </a>
          )}
          {personalInfo.githubUrl && <span>•</span>}
          {personalInfo.githubUrl && (
            <a
              href={ensureUrlProtocol(personalInfo.githubUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-sky-600 underline transition-colors cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            >
              {personalInfo.githubUrl.replace(/^https?:\/\/(www\.)?/, "")}
            </a>
          )}
        </div>
        {personalInfo.summary && (
          <p className="mt-2 text-[12px] text-slate-600 text-center max-w-xl mx-auto italic">
            {personalInfo.summary}
          </p>
        )}
      </header>

      {/* Education */}
      {education && education.length > 0 && (
        <section className="mt-4">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 mb-2">
            Education
          </h2>
          <div className="space-y-2.5">
            {education.map((edu) => {
              const bullets = getBulletTexts(edu.bulletPoints).filter((b) => Boolean(b && b.trim()));
              return (
                <div key={edu.id}>
                  <div className="flex justify-between items-baseline font-semibold text-slate-900">
                    <span>{edu.subtitle || (edu as any).institution || "University Name"}</span>
                    <span className="text-[12px] font-normal text-slate-600">
                      {edu.location}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline italic text-slate-800 text-[12px]">
                    <span>
                      {edu.title || (edu as any).degree}
                      {edu.gpa ? ` — GPA: ${edu.gpa}` : ""}
                    </span>
                    <span className="text-[11px] not-italic text-slate-600">
                      {formatDateRange(edu.startDate, edu.isCurrent ? "Present" : edu.endDate)}
                    </span>
                  </div>
                  {bullets.length > 0 && (
                    <ul className="list-disc ml-5 mt-1 space-y-0.5 text-slate-700 text-[12px]">
                      {bullets.map((bp, i) => (
                        <li key={i}>
                          <FormattedText text={bp} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <section className="mt-4">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 mb-2">
            Work Experience
          </h2>
          <div className="space-y-3">
            {experience.map((exp) => {
              const bullets = getBulletTexts(exp.bulletPoints).filter((b) => Boolean(b && b.trim()));
              return (
                <div key={exp.id}>
                  <div className="flex justify-between items-baseline font-semibold text-slate-900">
                    <span>{exp.subtitle || (exp as any).company || "Company Name"}</span>
                    <span className="text-[12px] font-normal text-slate-600">
                      {exp.location}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline italic text-slate-800 text-[12px]">
                    <span>{exp.title || (exp as any).role}</span>
                    <span className="text-[11px] not-italic text-slate-600">
                      {formatDateRange(exp.startDate, exp.isCurrent ? "Present" : exp.endDate)}
                    </span>
                  </div>
                  {exp.description && exp.description.trim() && (
                    <p className="mt-1 text-slate-700 text-[12px] leading-relaxed text-justify">
                      <FormattedText text={exp.description} />
                    </p>
                  )}
                  {bullets.length > 0 && (
                    <ul className="list-disc ml-5 mt-1 space-y-0.5 text-slate-700 text-[12px]">
                      {bullets.map((bp, i) => (
                        <li key={i}>
                          <FormattedText text={bp} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section className="mt-4">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 mb-2">
            Academic &amp; Technical Projects
          </h2>
          <div className="space-y-3">
            {projects.map((proj) => {
              const bullets = getBulletTexts(proj.bulletPoints).filter((b) => Boolean(b && b.trim()));
              const techList = proj.techStack && proj.techStack.length > 0
                ? proj.techStack
                : proj.subtitle ? proj.subtitle.split(",").map((s) => s.trim()).filter(Boolean) : [];
              return (
                <div key={proj.id}>
                  <div className="flex justify-between items-baseline text-slate-900">
                    <span className="font-semibold">
                      {proj.title || (proj as any).name}
                      {techList.length > 0 && (
                        <span className="font-normal italic text-slate-600 text-[12px] ml-1.5">
                          | {techList.join(", ")}
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] text-slate-600">
                      {formatDateRange(proj.startDate, proj.endDate)}
                    </span>
                  </div>
                  {(proj.url || (proj as any).linkUrl) && (
                    <div className="text-[11px] text-slate-600">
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
                    <p className="mt-1 text-slate-700 text-[12px] leading-relaxed text-justify">
                      <FormattedText text={proj.description} />
                    </p>
                  )}
                  {bullets.length > 0 && (
                    <ul className="list-disc ml-5 mt-1 space-y-0.5 text-slate-700 text-[12px]">
                      {bullets.map((bp, i) => (
                        <li key={i}>
                          <FormattedText text={bp} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Technical Skills */}
      {skillGroups && skillGroups.length > 0 && (
        <section className="mt-4">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 mb-2">
            Technical Skills
          </h2>
          <div className="space-y-1 text-[12px]">
            {skillGroups.map((group) => (
              <div key={group.id} className="flex">
                <span className="font-semibold text-slate-900 w-44 flex-shrink-0">
                  {group.categoryName}:
                </span>
                <span className="text-slate-700">
                  {group.skills.join(", ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Custom Sections */}
      {customSections.map((sec) => (
        <section key={sec.id} className="mt-4">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 mb-2">
            {sec.title}
          </h2>
          <div className="space-y-3">
            {sec.items.map((item) => {
              const bullets = getBulletTexts(item.bulletPoints).filter((b) => Boolean(b && b.trim()));
              const dateStr = formatDateRange(item.startDate, item.isCurrent ? "Present" : item.endDate);
              return (
                <div key={item.id}>
                  <div className="flex justify-between items-baseline font-semibold text-slate-900">
                    <span>{item.title}</span>
                    {(item.location || item.url) && (
                      <span className="text-[12px] font-normal text-slate-600 flex items-baseline gap-0">
                        {(Array.from(new Set([item.location, item.url].filter(Boolean))) as string[]).map((val, i, arr) => {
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
                    )}
                  </div>
                  {(item.subtitle || dateStr) && (
                    <div className="flex justify-between items-baseline italic text-slate-800 text-[12px]">
                      <span>{item.subtitle || ""}</span>
                      {dateStr && (
                        <span className="text-[11px] not-italic text-slate-600">
                          {dateStr}
                        </span>
                      )}
                    </div>
                  )}
                  {item.description && item.description.trim() && (
                    <p className="mt-1 text-slate-700 text-[12px] leading-relaxed text-justify">
                      <FormattedText text={item.description} />
                    </p>
                  )}
                  {bullets.length > 0 && (
                    <ul className="list-disc ml-5 mt-1 space-y-0.5 text-slate-700 text-[12px]">
                      {bullets.map((bp, i) => (
                        <li key={i}>
                          <FormattedText text={bp} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
