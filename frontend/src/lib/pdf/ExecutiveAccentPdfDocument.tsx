"use client";

import React from "react";
import { Document, Page, Text, View, Image, StyleSheet, Link } from "@react-pdf/renderer";
import { CVData, getSectionItems, getBulletTexts } from "@/types/cv";
import { stripMarkdown, sanitizePdfText, ensureUrlProtocol, formatDateRange } from "@/lib/formatText";
import { PdfFormattedText } from "./PdfFormattedText";

const styles = StyleSheet.create({
  page: {
    paddingTop: 38,
    paddingBottom: 38,
    paddingHorizontal: 40,
    fontFamily: "Plus Jakarta Sans",
    fontSize: 8.75,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
    lineHeight: 1.35,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarContainer: {
    width: 86,
    height: 86,
    marginRight: 20,
    flexShrink: 0,
  },
  avatarCircle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 3.5,
    overflow: "hidden",
    backgroundColor: "#F8FAFC",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarInitials: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 3.5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  initialsText: {
    fontSize: 22,
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 700,
  },
  headerContent: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
  },
  nameWrapper: {
    marginBottom: 1,
  },
  fullName: {
    fontSize: 22,
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    lineHeight: 1.15,
  },
  roleWrapper: {
    marginBottom: 2,
  },
  targetRole: {
    fontSize: 9.5,
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: "#334155",
    lineHeight: 1.25,
  },
  dividerRule: {
    width: "100%",
    height: 1.75,
    marginTop: 4,
    marginBottom: 9,
  },
  contactContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  contactItem: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 500,
    fontSize: 8.25,
    color: "#475569",
    marginBottom: 3,
  },
  contactPipe: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 400,
    fontSize: 8.25,
    color: "#94A3B8",
    marginHorizontal: 5.5,
    marginBottom: 3,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  sectionTitleText: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 700,
    fontSize: 9.5,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "#1E293B",
    marginRight: 12,
  },
  sectionTitleRule: {
    flex: 1,
    height: 1.5,
  },
  summaryText: {
    fontSize: 8.5,
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 400,
    color: "#475569",
    lineHeight: 1.4,
    textAlign: "justify",
  },
  entryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 3.5,
  },
  entryTitle: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 700,
    fontSize: 9.25,
    color: "#1E293B",
  },
  entryLocation: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 400,
    fontSize: 8.25,
    color: "#64748B",
  },
  entrySeparator: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 400,
    color: "#94A3B8",
  },
  entrySubtitle: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 600,
    fontSize: 8.625,
    color: "#475569",
  },
  entryDate: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 600,
    fontStyle: "italic",
    fontSize: 8.25,
  },
  projectUrlText: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 400,
    fontSize: 7.75,
    color: "#0284C7",
    textDecoration: "underline",
    marginTop: 1,
    marginBottom: 2.5,
  },
  bulletList: {
    marginLeft: 10,
    marginTop: 2,
    marginBottom: 3.5,
  },
  bulletItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 2.5,
  },
  bulletDot: {
    width: 13,
    fontSize: 8.5,
    color: "#475569",
  },
  bulletText: {
    flex: 1,
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 400,
    fontSize: 8.5,
    color: "#475569",
    lineHeight: 1.4,
  },
  skillRow: {
    flexDirection: "row",
    marginBottom: 2.5,
    fontSize: 8.5,
  },
  skillCategory: {
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 700,
    width: 120,
    color: "#1E293B",
    fontSize: 8.5,
  },
  skillText: {
    flex: 1,
    fontFamily: "Plus Jakarta Sans",
    fontWeight: 400,
    color: "#475569",
    fontSize: 8.5,
    lineHeight: 1.35,
  },
  twoColumnBulletContainer: {
    flexDirection: "row",
    marginLeft: 10,
    marginTop: 2,
    marginBottom: 3.5,
  },
  twoColumnBulletCol: {
    flex: 1,
    paddingRight: 8,
  },
});

function PdfBulletList({
  bullets,
  sectionType,
  styles,
}: {
  bullets: string[];
  sectionType?: string;
  styles: any;
}) {
  const validBullets = (bullets || []).filter((b) => typeof b === "string" && b.trim().length > 0);
  if (validBullets.length === 0) return null;

  const isTwoColumn = sectionType === "EDUCATION" && validBullets.length >= 4;

  if (isTwoColumn) {
    const mid = Math.ceil(validBullets.length / 2);
    const left = validBullets.slice(0, mid);
    const right = validBullets.slice(mid);

    return (
      <View style={styles.twoColumnBulletContainer}>
        <View style={styles.twoColumnBulletCol}>
          {left.map((bp, i) => (
            <View key={i} style={styles.bulletItem}>
              <Text style={styles.bulletDot}>•</Text>
              <PdfFormattedText text={bp} style={styles.bulletText} />
            </View>
          ))}
        </View>
        <View style={styles.twoColumnBulletCol}>
          {right.map((bp, i) => (
            <View key={i + mid} style={styles.bulletItem}>
              <Text style={styles.bulletDot}>•</Text>
              <PdfFormattedText text={bp} style={styles.bulletText} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.bulletList}>
      {validBullets.map((bp, i) => (
        <View key={i} style={styles.bulletItem}>
          <Text style={styles.bulletDot}>•</Text>
          <PdfFormattedText text={bp} style={styles.bulletText} />
        </View>
      ))}
    </View>
  );
}

export function ExecutiveAccentPdfDocument({ data }: { data: CVData }) {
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

  const contactEntries: { text: string; href?: string }[] = [
    personalInfo.email ? { text: personalInfo.email, href: `mailto:${personalInfo.email}` } : null,
    personalInfo.phone ? { text: personalInfo.phone, href: `tel:${personalInfo.phone}` } : null,
    personalInfo.location ? { text: personalInfo.location } : null,
    personalInfo.linkedinUrl ? { text: personalInfo.linkedinUrl.replace(/^https?:\/\/(www\.)?/, ""), href: ensureUrlProtocol(personalInfo.linkedinUrl) } : null,
    personalInfo.portfolioUrl ? { text: personalInfo.portfolioUrl.replace(/^https?:\/\/(www\.)?/, ""), href: ensureUrlProtocol(personalInfo.portfolioUrl) } : null,
    personalInfo.githubUrl ? { text: personalInfo.githubUrl.replace(/^https?:\/\/(www\.)?/, ""), href: ensureUrlProtocol(personalInfo.githubUrl) } : null,
  ].filter(Boolean) as { text: string; href?: string }[];

  return (
    <Document title={`${personalInfo.fullName || "Resume"} - Executive CV`}>
      <Page size="A4" style={styles.page}>
        {/* Header with Photo and Info */}
        <View style={styles.headerRow}>
          <View style={styles.avatarContainer}>
            {photoUrl && typeof photoUrl === "string" && photoUrl.trim().length > 0 ? (
              <View style={[styles.avatarCircle, { borderColor: accentColor }]}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <Image src={photoUrl} style={styles.avatarImage} />
              </View>
            ) : (
              <View style={[styles.avatarInitials, { borderColor: accentColor }]}>
                <Text style={[styles.initialsText, { color: accentColor }]}>{initials}</Text>
              </View>
            )}
          </View>

          <View style={styles.headerContent}>
            <View style={styles.nameWrapper}>
              <Text style={[styles.fullName, { color: accentColor }]}>
                {personalInfo.fullName || "Richard Sanchez"}
              </Text>
            </View>
            {data.targetRole ? (
              <View style={styles.roleWrapper}>
                <Text style={styles.targetRole}>{data.targetRole}</Text>
              </View>
            ) : null}
            {/* Consistent Accent Color Divider Line */}
            <View style={[styles.dividerRule, { backgroundColor: accentColor }]} />
            {contactEntries.length > 0 && (
              <View style={styles.contactContainer}>
                {contactEntries.map((item, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <Text style={styles.contactPipe}>|</Text>}
                    {item.href ? (
                      <Link
                        src={item.href}
                        style={[styles.contactItem, { textDecoration: "none" }]}
                      >
                        {item.text}
                      </Link>
                    ) : (
                      <Text
                        style={styles.contactItem}
                        hyphenationCallback={(word) => [word]}
                      >
                        {item.text}
                      </Text>
                    )}
                  </React.Fragment>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Profile Summary */}
        {personalInfo.summary ? (
          <View style={{ marginBottom: 4 }}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitleText}>
                PROFILE SUMMARY
              </Text>
              <View style={[styles.sectionTitleRule, { backgroundColor: accentColor }]} />
            </View>
            <Text style={styles.summaryText}>{sanitizePdfText(personalInfo.summary)}</Text>
          </View>
        ) : null}

        {/* Education */}
        {education && education.length > 0 && (
          <View style={{ marginBottom: 4 }}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitleText}>EDUCATION</Text>
              <View style={[styles.sectionTitleRule, { backgroundColor: accentColor }]} />
            </View>
            {education.map((edu) => {
              const bullets = getBulletTexts(edu.bulletPoints);
              const dateStr = formatDateRange(edu.startDate, edu.isCurrent ? "PRESENT" : edu.endDate).toUpperCase();
              const institution = edu.subtitle || (edu as any).institution;
              const degree = edu.title || (edu as any).degree;
              const mainTitle = institution || degree || "";
              const subTitle = institution && degree ? degree : "";

              return (
                <View key={edu.id} style={{ marginBottom: 5.5 }}>
                  <View style={[styles.entryRow, subTitle ? { marginBottom: 1.5 } : {}]}>
                    <Text style={styles.entryTitle}>
                      {mainTitle}
                      {edu.location ? (
                        <Text style={styles.entryLocation}>{`   (${edu.location})`}</Text>
                      ) : null}
                      {!subTitle && edu.gpa ? (
                        <Text style={styles.entryLocation}>{`   •   GPA: ${edu.gpa}`}</Text>
                      ) : null}
                    </Text>
                    {dateStr ? (
                      <Text style={[styles.entryDate, { color: accentColor }]}>
                        {dateStr}
                      </Text>
                    ) : null}
                  </View>
                  {subTitle ? (
                    <View style={{ marginTop: 0.5, marginBottom: 2.5 }}>
                      <Text style={styles.entrySubtitle}>
                        {subTitle}
                        {edu.gpa ? (
                          <Text style={styles.entryLocation}>{`   •   GPA: ${edu.gpa}`}</Text>
                        ) : null}
                      </Text>
                    </View>
                  ) : null}
                  <PdfBulletList bullets={bullets} sectionType="EDUCATION" styles={styles} />
                </View>
              );
            })}
          </View>
        )}

        {/* Work Experience */}
        {experience && experience.length > 0 && (
          <View style={{ marginBottom: 4 }}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitleText}>
                WORK EXPERIENCE
              </Text>
              <View style={[styles.sectionTitleRule, { backgroundColor: accentColor }]} />
            </View>
            {experience.map((exp) => {
              const bullets = getBulletTexts(exp.bulletPoints);
              const dateStr = formatDateRange(exp.startDate, exp.isCurrent ? "PRESENT" : exp.endDate).toUpperCase();
              const company = exp.subtitle || (exp as any).company;
              const role = exp.title || (exp as any).role;
              const mainTitle = company || role || "";
              const subTitle = company && role ? role : "";

              return (
                <View key={exp.id} style={{ marginBottom: 5.5 }}>
                  <View style={styles.entryRow}>
                    <Text style={styles.entryTitle}>
                      {mainTitle}
                      {exp.location ? (
                        <Text style={styles.entryLocation}>{`   (${exp.location})`}</Text>
                      ) : null}
                    </Text>
                    {dateStr ? (
                      <Text style={[styles.entryDate, { color: accentColor }]}>
                        {dateStr}
                      </Text>
                    ) : null}
                  </View>
                  {subTitle ? (
                    <View style={{ marginTop: 0.5, marginBottom: 2.5 }}>
                      <Text style={styles.entrySubtitle}>{subTitle}</Text>
                    </View>
                  ) : null}
                  {exp.description ? (
                    <PdfFormattedText
                      text={exp.description}
                      style={[styles.summaryText, { marginTop: 2, marginBottom: 2 }]}
                    />
                  ) : null}
                  <PdfBulletList bullets={bullets} sectionType="EXPERIENCE" styles={styles} />
                </View>
              );
            })}
          </View>
        )}

        {/* Key Projects */}
        {projects && projects.length > 0 && (
          <View style={{ marginBottom: 4 }}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitleText}>
                KEY PROJECTS
              </Text>
              <View style={[styles.sectionTitleRule, { backgroundColor: accentColor }]} />
            </View>
            {projects.map((proj) => {
              const bullets = getBulletTexts(proj.bulletPoints);
              const dateStr = formatDateRange(proj.startDate, proj.endDate).toUpperCase();
              return (
                <View key={proj.id} style={{ marginBottom: 5.5 }}>
                  <View style={styles.entryRow}>
                    <Text style={styles.entryTitle}>
                      {proj.title || (proj as any).name}
                    </Text>
                    {dateStr ? (
                      <Text style={[styles.entryDate, { color: accentColor }]}>
                        {dateStr}
                      </Text>
                    ) : null}
                  </View>
                  {(proj.url || (proj as any).linkUrl) ? (
                    <Link
                      src={ensureUrlProtocol(proj.url || (proj as any).linkUrl)}
                      style={styles.projectUrlText}
                    >
                      {proj.url || (proj as any).linkUrl}
                    </Link>
                  ) : null}
                  {proj.description ? (
                    <PdfFormattedText
                      text={proj.description}
                      style={[styles.summaryText, { marginTop: 2, marginBottom: 2 }]}
                    />
                  ) : null}
                  <PdfBulletList bullets={bullets} sectionType="PROJECTS" styles={styles} />
                </View>
              );
            })}
          </View>
        )}

        {/* Skills */}
        {skillGroups && skillGroups.length > 0 && (
          <View style={{ marginBottom: 4 }}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitleText}>
                SKILLS &amp; EXPERTISE
              </Text>
              <View style={[styles.sectionTitleRule, { backgroundColor: accentColor }]} />
            </View>
            {skillGroups.map((group) => {
              const skillsStr = Array.isArray(group.skills)
                ? group.skills.filter(Boolean).map(String).join(", ")
                : typeof group.skills === "string"
                  ? group.skills
                  : "";
              return (
                <View key={group.id} style={styles.skillRow}>
                  <Text style={styles.skillCategory}>{group.categoryName}:</Text>
                  <Text style={styles.skillText}>{skillsStr}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Custom Sections */}
        {customSections.map((sec) => (
          <View key={sec.id} style={{ marginBottom: 4 }}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitleText}>
                {(sec.title || sec.customTitle || "CUSTOM SECTION").toUpperCase()}
              </Text>
              <View style={[styles.sectionTitleRule, { backgroundColor: accentColor }]} />
            </View>
            {(sec.items || []).map((item) => {
              const bullets = getBulletTexts(item.bulletPoints);
              const dateStr = formatDateRange(item.startDate, item.isCurrent ? "PRESENT" : item.endDate).toUpperCase();
              const contactInfoParts = Array.from(new Set([item.location, item.url].filter(Boolean))) as string[];
              const hasContactInfo = contactInfoParts.length > 0;
              return (
                <View key={item.id} style={{ marginBottom: 3 }}>
                  <View style={styles.entryRow}>
                    <Text style={styles.entryTitle}>{item.title || ""}</Text>
                    {dateStr ? (
                      <Text style={[styles.entryDate, { color: accentColor }]}>
                        {dateStr}
                      </Text>
                    ) : hasContactInfo ? (
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        {contactInfoParts.map((part, pIdx) => {
                          const isUrl = /^https?:\/\//i.test(part) || /^www\./i.test(part);
                          return (
                            <React.Fragment key={pIdx}>
                              {pIdx > 0 && <Text style={styles.entryLocation}>   |   </Text>}
                              {isUrl ? (
                                <Link src={ensureUrlProtocol(part)} style={[styles.entryLocation, { color: "#0284C7", textDecoration: "underline" }]}>
                                  {part}
                                </Link>
                              ) : (
                                <Text style={styles.entryLocation}>{part}</Text>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </View>
                    ) : null}
                  </View>
                  {item.subtitle ? (
                    <Text style={{ fontSize: 7.75, color: "#475569", marginTop: 0.5, fontStyle: "italic" }}>
                      {item.subtitle}
                    </Text>
                  ) : null}
                  {hasContactInfo && dateStr ? (
                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 1 }}>
                      {contactInfoParts.map((part, pIdx) => {
                        const isUrl = /^https?:\/\//i.test(part) || /^www\./i.test(part);
                        return (
                          <React.Fragment key={pIdx}>
                            {pIdx > 0 && <Text style={styles.entryLocation}>   |   </Text>}
                            {isUrl ? (
                              <Link src={ensureUrlProtocol(part)} style={[styles.entryLocation, { color: "#0284C7", textDecoration: "underline" }]}>
                                {part}
                              </Link>
                            ) : (
                              <Text style={styles.entryLocation}>{part}</Text>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </View>
                  ) : null}
                  {item.description ? (
                    <PdfFormattedText
                      text={item.description}
                      style={[styles.summaryText, { marginTop: 2, marginBottom: 2 }]}
                    />
                  ) : null}
                  <PdfBulletList bullets={bullets} sectionType="CUSTOM" styles={styles} />
                </View>
              );
            })}
          </View>
        ))}
      </Page>
    </Document>
  );
}
