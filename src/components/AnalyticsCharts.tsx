import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { GradeTrendPoint, CourseEngagement } from "@/types";

// ── Shared Colors ────────────────────────────────────────────
const COLORS = ["#a78bfa", "#34d399", "#fbbf24", "#f472b6", "#60a5fa", "#fb923c"];
const PIE_COLORS = ["#a78bfa", "#f59e0b"];

// ── Custom Tooltip ────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs shadow-xl">
        <p className="text-slate-400 mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} className="font-semibold text-white">
            {entry.name}: <span className="text-primary">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ── Grade Trend Chart ────────────────────────────────────────
interface GradeTrendChartProps {
  data: GradeTrendPoint[];
}

export const GradeTrendChart: React.FC<GradeTrendChartProps> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
        No grade data available yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis
          dataKey="date"
          tick={{ fill: "#94a3b8", fontSize: 10 }}
          axisLine={{ stroke: "#334155" }}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: "#94a3b8", fontSize: 10 }}
          axisLine={{ stroke: "#334155" }}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="grade"
          name="Grade"
          stroke="#a78bfa"
          strokeWidth={2.5}
          dot={{ fill: "#a78bfa", strokeWidth: 0, r: 4 }}
          activeDot={{ r: 6, fill: "#a78bfa", stroke: "#fff", strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// ── Course Engagement Bar Chart ──────────────────────────────
interface CourseEngagementChartProps {
  data: CourseEngagement[];
}

export const CourseEngagementChart: React.FC<CourseEngagementChartProps> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
        No course data available yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis
          dataKey="course"
          tick={{ fill: "#94a3b8", fontSize: 9 }}
          axisLine={{ stroke: "#334155" }}
          tickLine={false}
          angle={-20}
          textAnchor="end"
        />
        <YAxis
          tick={{ fill: "#94a3b8", fontSize: 10 }}
          axisLine={{ stroke: "#334155" }}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="submissions" name="Submissions" fill="#34d399" radius={[4, 4, 0, 0]} />
        <Bar dataKey="avgGrade" name="Avg Grade" fill="#a78bfa" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

// ── Submission Rate Pie Chart ────────────────────────────────
interface SubmissionPieChartProps {
  data: Array<{ name: string; value: number }>;
}

export const SubmissionPieChart: React.FC<SubmissionPieChartProps> = ({ data }) => {
  const total = data.reduce((a, b) => a + b.value, 0);

  if (total === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
        No submission data available yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={4}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => (
            <span className="text-slate-300 text-xs">{value}</span>
          )}
        />
        <Tooltip content={<CustomTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );
};
