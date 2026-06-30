import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Activity, BarChart3, Target } from "lucide-react";

// ─── Helpers ────────────────────────────────────────────────────────────────

export function getScoreColor(score) {
  if (score >= 80) return "#10b981";
  if (score >= 50) return "#2563eb";
  return "#f43f5e";
}

function buildCategoryData(categoryScores = []) {
  return categoryScores.map((item) => ({
    name: item.category,
    "Coverage %": item.score,
    Matched: item.matched_count,
    Required: item.required_count,
    Missing: Math.max(0, item.required_count - item.matched_count)
  }));
}

// ─── Score Gauge (kept for backwards-compat, not used in new layout) ─────────

export function ScoreGauge({ matchScore }) {
  const normalizedScore = Math.max(0, Math.min(Number(matchScore) || 0, 100));
  const scoreColor = getScoreColor(normalizedScore);
  const scorePieData = [
    { name: "Matched", value: normalizedScore },
    { name: "Gap", value: 100 - normalizedScore }
  ];

  return (
    <div className="relative flex h-[160px] items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={scorePieData}
            cx="50%"
            cy="50%"
            innerRadius={56}
            outerRadius={72}
            startAngle={220}
            endAngle={-40}
            dataKey="value"
            stroke="none"
          >
            <Cell fill={scoreColor} />
            <Cell fill="#27272a" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-4xl font-bold tracking-tight text-white">
          {normalizedScore}%
        </span>
        <span
          className="mt-2 rounded-md border px-2.5 py-1 text-xs font-semibold"
          style={{
            backgroundColor: `${scoreColor}18`,
            color: scoreColor,
            borderColor: `${scoreColor}35`
          }}
        >
          {normalizedScore >= 80 ? "Strong fit" : normalizedScore >= 50 ? "Good fit" : "Skill gap"}
        </span>
      </div>
    </div>
  );
}

// ─── Category Coverage Chart ─────────────────────────────────────────────────

export function CategoryCoverageChart({ categoryScores = [] }) {
  const categoryData = buildCategoryData(categoryScores);
  const hasCategoryData = categoryData.length > 0;

  return (
    <div className="flex flex-col">
      <ChartHeader
        icon={BarChart3}
        title="Category Coverage"
        description="How much of each required skill category is already in your resume."
      />
      <div className="mt-5 h-[200px]">
        {hasCategoryData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categoryData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#a1a1aa"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={100}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(39,39,42,0.35)" }} />
              <Bar dataKey="Coverage %" radius={[0, 5, 5, 0]} barSize={12} fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ChartEmpty label="No category coverage data was returned." />
        )}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400">
        Blue bars show coverage percentage — longer bars mean better alignment.
      </p>
    </div>
  );
}

// ─── Skill Distribution Chart ────────────────────────────────────────────────

export function SkillDistributionChart({ categoryScores = [] }) {
  const categoryData = buildCategoryData(categoryScores);
  const hasCategoryData = categoryData.length > 0;

  return (
    <div className="flex flex-col">
      <ChartHeader
        icon={Activity}
        title="Skill Distribution"
        description="Matched, missing, and required skill volume across the role profile."
      />
      <div className="mt-5 h-[200px]">
        {hasCategoryData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} margin={{ top: 10, right: 16, left: -14, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#a1a1aa"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(39,39,42,0.35)" }} />
              <Bar dataKey="Matched" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={26} />
              <Bar dataKey="Missing" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={26} />
              <Bar dataKey="Required" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={26} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ChartEmpty label="No skill distribution data was returned." />
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <LegendDot color="bg-emerald-500" label="Matched" />
        <LegendDot color="bg-rose-500" label="Missing" />
        <LegendDot color="bg-blue-500" label="Required" />
      </div>
    </div>
  );
}

// ─── Shared sub-components ───────────────────────────────────────────────────

function ChartHeader({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800/80 text-zinc-300">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-zinc-100">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-zinc-400">{description}</p>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/95 p-3 text-xs shadow-2xl shadow-black/30">
        <p className="mb-1.5 font-semibold text-zinc-100">{label}</p>
        {payload.map((entry) => (
          <p key={entry.name} style={{ color: entry.color }} className="font-medium">
            {entry.name}: {entry.value}
            {entry.name === "Coverage %" ? "%" : ""}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

function ChartEmpty({ label }) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/35 text-center">
      <Target className="mb-2 h-5 w-5 text-zinc-600" />
      <p className="text-sm text-zinc-500">{label}</p>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950/55 px-2.5 py-1 text-sm text-zinc-400">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  );
}

// ─── Default export (legacy — kept for any imports that still use it) ─────────

export default function Visuals({ matchScore, categoryScores = [] }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="saas-card p-6">
        <CategoryCoverageChart categoryScores={categoryScores} />
      </div>
      <div className="saas-card p-6">
        <SkillDistributionChart categoryScores={categoryScores} />
      </div>
    </div>
  );
}
