import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Lightbulb,
  RefreshCw,
  Target,
  XCircle
} from "lucide-react";
import { CategoryCoverageChart, SkillDistributionChart, getScoreColor } from "./Visuals";

// ─── Animation presets ───────────────────────────────────────────────────────

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, delay }
});

// ─── Priority style map ──────────────────────────────────────────────────────

const priorityConfig = {
  High: {
    badge: "border-rose-400/30 bg-rose-400/10 text-rose-300",
    bar: "bg-rose-400"
  },
  Medium: {
    badge: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    bar: "bg-amber-400"
  },
  Low: {
    badge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    bar: "bg-emerald-400"
  }
};

const roadmapActions = [
  "Build foundation",
  "Practice in context",
  "Ship a proof point",
  "Add to resume"
];

// ─── Main Dashboard ──────────────────────────────────────────────────────────

export default function Dashboard({ data, onReset }) {
  const {
    job_role = "Target Role",
    match_score = 0,
    strength_level = "Low",
    matched_skills = [],
    missing_skills = [],
    matched_skills_by_category = {},
    missing_skills_by_category = {},
    skill_category_scores = [],
    learning_roadmap = [],
    resume_suggestions = []
  } = data;

  const [activeRoadmapSkill, setActiveRoadmapSkill] = useState(
    learning_roadmap.length > 0 ? learning_roadmap[0].skill : null
  );

  const activeRoadmap = learning_roadmap.find((r) => r.skill === activeRoadmapSkill);
  const recommendedSkills =
    learning_roadmap.length > 0
      ? learning_roadmap.map((item) => item.skill)
      : missing_skills.slice(0, 8);

  const normalizedScore = Math.max(0, Math.min(Number(match_score) || 0, 100));
  const scoreColor = getScoreColor(normalizedScore);
  const scoreLabel =
    normalizedScore >= 80 ? "Strong alignment" : normalizedScore >= 50 ? "Good foundation" : "Needs focus";

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 md:py-12">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <motion.header
        {...fadeUp(0)}
        className="mb-10 flex flex-col gap-4 border-b border-zinc-800 pb-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 sm:text-3xl">Resume Match Report</h1>
          <p className="mt-2 text-base leading-relaxed text-zinc-400">
            Here's how your resume compares with the selected job role.
          </p>
        </div>
        <button
          onClick={onReset}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/80 px-5 py-2.5 text-sm font-semibold text-zinc-100 transition hover:-translate-y-0.5 hover:border-zinc-600 hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        >
          <RefreshCw className="h-4 w-4" />
          New Analysis
        </button>
      </motion.header>

      {/* ── Section 1 · Overview Hero ───────────────────────────────────────── */}
      <motion.section {...fadeUp(0.05)} className="mb-10">
        <SectionLabel>Overview</SectionLabel>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4">
          {/* Large score card — spans 2 columns */}
          <div className="saas-card col-span-1 flex flex-col justify-between p-6 md:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm font-semibold text-zinc-400">Resume Match Score</span>
            </div>
            <div
              className="mb-2 text-6xl font-bold tracking-tight"
              style={{ color: scoreColor }}
            >
              {normalizedScore}%
            </div>
            <div className="mb-4">
              <span
                className="inline-block rounded-lg border px-3 py-1 text-sm font-semibold"
                style={{
                  backgroundColor: `${scoreColor}18`,
                  color: scoreColor,
                  borderColor: `${scoreColor}35`
                }}
              >
                {scoreLabel}
              </span>
            </div>
            {/* Progress bar */}
            <div className="h-2.5 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${normalizedScore}%`,
                  backgroundColor: scoreColor
                }}
              />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Overall score — based on how well your resume skills match the job requirements.
            </p>
          </div>

          {/* Detected Job Role */}
          <div className="saas-card flex flex-col justify-between p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10">
              <BriefcaseBusiness className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Detected Job Role
              </p>
              <p className="mt-1.5 text-lg font-semibold leading-tight text-zinc-100">
                {job_role}
              </p>
              <p className="mt-1 text-sm text-zinc-500">{strength_level} profile</p>
            </div>
          </div>

          {/* Matched & Missing stacked */}
          <div className="flex flex-col gap-4">
            <div className="saas-card flex flex-1 flex-col justify-between p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Matched Skills
                </p>
                <p className="mt-1 text-3xl font-bold text-emerald-400">
                  {matched_skills.length}
                </p>
                <p className="mt-0.5 text-sm text-zinc-500">Found in your resume</p>
              </div>
            </div>
            <div className="saas-card flex flex-1 flex-col justify-between p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10">
                <XCircle className="h-5 w-5 text-rose-400" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Missing Skills
                </p>
                <p className="mt-1 text-3xl font-bold text-rose-400">
                  {missing_skills.length}
                </p>
                <p className="mt-0.5 text-sm text-zinc-500">Skills to add</p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ── Section 2 · Skill Gap Summary ──────────────────────────────────── */}
      <motion.section {...fadeUp(0.1)} className="mb-10">
        <SectionLabel>Skill Gap Summary</SectionLabel>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
          <SkillGroup
            title="Matched Skills"
            count={matched_skills.length}
            categoryMap={matched_skills_by_category}
            empty="No matching skills detected yet."
            tone="emerald"
          />
          <SkillGroup
            title="Missing Skills"
            count={missing_skills.length}
            categoryMap={missing_skills_by_category}
            empty="No missing skills detected."
            tone="rose"
          />
          <SkillGroup
            title="Recommended Next Skills"
            count={recommendedSkills.length}
            flatSkills={recommendedSkills}
            empty="No recommendations available."
            tone="blue"
          />
        </div>
      </motion.section>

      {/* ── Section 3 · Category Analysis Charts ───────────────────────────── */}
      <motion.section {...fadeUp(0.15)} className="mb-10">
        <SectionLabel>Category Analysis</SectionLabel>
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="saas-card p-6">
            <CategoryCoverageChart categoryScores={skill_category_scores} />
          </div>
          <div className="saas-card p-6">
            <SkillDistributionChart categoryScores={skill_category_scores} />
          </div>
        </div>
      </motion.section>

      {/* ── Section 4 · Resume Improvement Suggestions ─────────────────────── */}
      <motion.section {...fadeUp(0.2)} className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <SectionLabel>Resume Improvement Suggestions</SectionLabel>
          <span className="rounded-lg border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-sm font-medium text-amber-300">
            <Lightbulb className="mr-1.5 inline h-3.5 w-3.5" />
            {resume_suggestions.length} tips
          </span>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-zinc-400">
          Convert this analysis into sharper resume evidence with these targeted actions.
        </p>
        {resume_suggestions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {resume_suggestions.map((suggestion, idx) => {
              const priority = ["High", "Medium", "Low"][idx % 3];
              const cfg = priorityConfig[priority];
              const parsed = parseSuggestion(suggestion);
              return (
                <div
                  key={`${suggestion}-${idx}`}
                  className="saas-card flex flex-col gap-3 p-5 transition hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold ${cfg.badge}`}
                    >
                      {priority} Priority
                    </span>
                    <ChevronRight className="h-4 w-4 text-zinc-600" />
                  </div>
                  {parsed.title && (
                    <h3 className="text-base font-semibold text-zinc-100">{parsed.title}</h3>
                  )}
                  <p className="text-sm leading-relaxed text-zinc-300">{parsed.body}</p>
                  {/* Priority indicator bar */}
                  <div className="h-1 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full rounded-full ${cfg.bar}`}
                      style={{ width: priority === "High" ? "100%" : priority === "Medium" ? "60%" : "30%" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyPanel label="No resume suggestions were returned." />
        )}
      </motion.section>

      {/* ── Section 5 · Learning Roadmap ────────────────────────────────────── */}
      <motion.section {...fadeUp(0.25)} className="mb-4">
        <div className="mb-4 flex items-center gap-3">
          <SectionLabel>Learning Roadmap</SectionLabel>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-zinc-400">
          A focused week-by-week plan to close your most impactful skill gaps.
        </p>

        {learning_roadmap.length > 0 ? (
          <div className="saas-card p-6">
            {/* Skill selector tabs */}
            <div className="mb-6 flex flex-wrap gap-2">
              {learning_roadmap.map((roadmap) => (
                <button
                  key={roadmap.skill}
                  onClick={() => setActiveRoadmapSkill(roadmap.skill)}
                  className={`rounded-xl border px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                    activeRoadmapSkill === roadmap.skill
                      ? "border-blue-500/40 bg-blue-500/15 text-blue-200"
                      : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
                  }`}
                >
                  <BookOpen className="mr-1.5 inline h-3.5 w-3.5" />
                  {roadmap.skill}
                </button>
              ))}
            </div>

            {/* Vertical timeline */}
            <AnimatePresence mode="wait">
              {activeRoadmap && (
                <motion.div
                  key={activeRoadmap.skill}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="relative space-y-4 pl-2 before:absolute before:left-[22px] before:top-5 before:h-[calc(100%-32px)] before:w-px before:bg-blue-500/25"
                >
                  {activeRoadmap.weeks.map((weekText, index) => {
                    const parsed = parseWeekText(weekText);
                    return (
                      <div key={`${activeRoadmap.skill}-${index}`} className="relative flex gap-4">
                        {/* Week circle */}
                        <div className="z-10 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border-2 border-blue-500/35 bg-zinc-900 text-sm font-bold text-blue-300">
                          {index + 1}
                        </div>
                        {/* Week card */}
                        <div className="flex-1 rounded-xl border border-zinc-700/60 bg-zinc-800/40 p-4">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                              Week {index + 1}
                            </span>
                            <span className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-400">
                              {roadmapActions[index] || "Practice"}
                            </span>
                          </div>
                          <h3 className="mb-1.5 text-base font-semibold text-zinc-100">
                            {parsed.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-zinc-400">
                            {parsed.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <EmptyPanel label="No learning roadmap was returned." />
        )}
      </motion.section>
    </div>
  );
}

// ─── Section Label ───────────────────────────────────────────────────────────

function SectionLabel({ children }) {
  return (
    <h2 className="text-xl font-bold text-zinc-100">{children}</h2>
  );
}

// ─── Skill Group Card ────────────────────────────────────────────────────────

function SkillGroup({ title, count, categoryMap, flatSkills, empty, tone }) {
  const toneMap = {
    emerald: {
      dot: "bg-emerald-400",
      pill: "border-emerald-400/20 bg-emerald-400/8 text-emerald-300",
      pillDot: "bg-emerald-400",
      countBadge: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
      heading: "text-emerald-300"
    },
    rose: {
      dot: "bg-rose-400",
      pill: "border-rose-400/20 bg-rose-400/8 text-rose-300",
      pillDot: "bg-rose-400",
      countBadge: "border-rose-400/20 bg-rose-400/10 text-rose-300",
      heading: "text-rose-300"
    },
    blue: {
      dot: "bg-blue-400",
      pill: "border-blue-400/20 bg-blue-400/8 text-blue-300",
      pillDot: "bg-blue-400",
      countBadge: "border-blue-400/20 bg-blue-400/10 text-blue-300",
      heading: "text-blue-300"
    }
  };

  const t = toneMap[tone] || toneMap.blue;
  const entries = categoryMap ? Object.entries(categoryMap) : [];

  return (
    <div className="saas-card flex min-h-[300px] flex-col p-5">
      {/* Card header */}
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${t.dot}`} />
          <h3 className="text-base font-semibold text-zinc-100">{title}</h3>
        </div>
        <span
          className={`rounded-lg border px-2.5 py-1 text-sm font-bold ${t.countBadge}`}
        >
          {count}
        </span>
      </div>

      {/* Skill content */}
      <div className="flex-1 overflow-y-auto pr-0.5">
        {flatSkills ? (
          flatSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {flatSkills.map((skill) => (
                <SkillPill key={skill} skill={skill} t={t} />
              ))}
            </div>
          ) : (
            <EmptyPanel label={empty} compact />
          )
        ) : entries.length > 0 ? (
          <div className="space-y-5">
            {entries.map(([category, skills]) => (
              <div key={category}>
                <div className={`mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${t.heading}`}>
                  <CircleDot className="h-3.5 w-3.5" />
                  {category}
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <SkillPill key={skill} skill={skill} t={t} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyPanel label={empty} compact />
        )}
      </div>
    </div>
  );
}

// ─── Skill Pill ──────────────────────────────────────────────────────────────

function SkillPill({ skill, t }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium ${t.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${t.pillDot}`} />
      {skill}
    </span>
  );
}

// ─── Empty Panel ─────────────────────────────────────────────────────────────

function EmptyPanel({ label, compact }) {
  return (
    <div
      className={`flex flex-1 flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/40 text-center ${
        compact ? "min-h-36 p-4" : "p-8"
      }`}
    >
      <Target className="mb-3 h-6 w-6 text-zinc-600" />
      <p className="text-sm leading-relaxed text-zinc-500">{label}</p>
    </div>
  );
}

// ─── Parsers ─────────────────────────────────────────────────────────────────

function parseWeekText(weekText) {
  const cleaned = String(weekText).replace(/^week\s*\d+\s*[:.-]?\s*/i, "").trim();
  const separatorIndex = cleaned.indexOf(":");
  if (separatorIndex > -1) {
    return {
      title: cleaned.slice(0, separatorIndex).trim() || "Focus area",
      description: cleaned.slice(separatorIndex + 1).trim() || cleaned
    };
  }
  const parts = cleaned.split(" - ");
  if (parts.length > 1) {
    return {
      title: parts[0].trim(),
      description: parts.slice(1).join(" - ").trim()
    };
  }
  return {
    title: "Focused practice",
    description: cleaned || "Complete the weekly learning task and document the outcome."
  };
}

function parseSuggestion(suggestion) {
  const str = String(suggestion).trim();
  const colonIdx = str.indexOf(":");
  if (colonIdx > -1 && colonIdx < 60) {
    return {
      title: str.slice(0, colonIdx).trim(),
      body: str.slice(colonIdx + 1).trim()
    };
  }
  const dashIdx = str.indexOf(" – ");
  if (dashIdx > -1 && dashIdx < 60) {
    return {
      title: str.slice(0, dashIdx).trim(),
      body: str.slice(dashIdx + 3).trim()
    };
  }
  return { title: null, body: str };
}
