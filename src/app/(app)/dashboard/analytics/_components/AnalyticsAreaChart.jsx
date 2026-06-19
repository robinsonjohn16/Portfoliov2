'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useTheme } from "next-themes";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-[#1e1b3a] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 shadow-xl text-[12px]">
      <p className="text-slate-500 dark:text-slate-400 font-medium mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="font-semibold" style={{ color: p.color }}>
          {p.name.charAt(0).toUpperCase() + p.name.slice(1)}: <span className="tabular-nums text-slate-900 dark:text-white">{p.value.toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsAreaChart({ data, metric = "visitors" }) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const gridStroke = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const tickFill   = isDark ? "#64748b" : "#94a3b8";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="gradVisitors" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={isDark ? 0.4 : 0.25} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity={isDark ? 0.4 : 0.25} />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fontWeight: 500, fill: tickFill }}
          dy={10}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fontWeight: 500, fill: tickFill }}
          tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v}
        />
        <Tooltip content={<CustomTooltip />} />
        {metric === "visitors" || metric === "both" ? (
          <Area
            type="monotone"
            dataKey="visitors"
            stroke="#8b5cf6"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#gradVisitors)"
            dot={false}
            activeDot={{ r: 5, fill: "#8b5cf6", strokeWidth: 0 }}
          />
        ) : null}
        {metric === "views" || metric === "both" ? (
          <Area
            type="monotone"
            dataKey="views"
            stroke="#3b82f6"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#gradViews)"
            dot={false}
            activeDot={{ r: 5, fill: "#3b82f6", strokeWidth: 0 }}
          />
        ) : null}
      </AreaChart>
    </ResponsiveContainer>
  );
}
