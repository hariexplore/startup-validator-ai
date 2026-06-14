import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell, Legend,
  LineChart, Line, CartesianGrid, PieChart, Pie,
} from "recharts";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { getValidation } from "@/services/api";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { scoreColor } from "@/lib/utils";

const COLORS = ["#6366F1", "#0EA5E9", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444", "#EC4899"];

export function Analytics() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const numId = Number(id);

  const { data: validation } = useQuery({
    queryKey: ["validation", numId],
    queryFn: () => getValidation(numId),
    enabled: !!numId,
  });

  if (!numId) {
    return (
      <div className="max-w-5xl mx-auto glass-card p-12 text-center">
        <BarChart3 size={40} className="text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400">Select a validation to view analytics</p>
      </div>
    );
  }

  if (!validation) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size={40} />
      </div>
    );
  }

  if (validation.status !== "completed" || !validation.analysis) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <button onClick={() => navigate(-1)} className="btn-ghost">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="glass-card p-12 text-center">
          <BarChart3 size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">Analytics available after validation completes</p>
        </div>
      </div>
    );
  }

  const a = validation.analysis;

  const radarData = [
    { subject: "Market", value: validation.market_score ?? 0 },
    { subject: "Competition", value: validation.competition_score ?? 0 },
    { subject: "Product", value: validation.product_score ?? 0 },
    { subject: "Finance", value: validation.finance_score ?? 0 },
    { subject: "Risk", value: validation.risk_score ?? 0 },
    { subject: "Investment", value: validation.investment_score ?? 0 },
  ];

  const scoreBarData = [
    { name: "Market", score: validation.market_score ?? 0 },
    { name: "Investment", score: validation.investment_score ?? 0 },
    { name: "Competition", score: validation.competition_score ?? 0 },
    { name: "Product", score: validation.product_score ?? 0 },
    { name: "Finance", score: validation.finance_score ?? 0 },
    { name: "Risk", score: validation.risk_score ?? 0 },
  ];

  const riskData = (a.key_risks ?? []).reduce(
    (acc: Record<string, number>, r) => {
      acc[r.severity] = (acc[r.severity] ?? 0) + 1;
      return acc;
    },
    {}
  );

  const riskPieData = Object.entries(riskData).map(([name, value]) => ({
    name,
    value,
    color: name === "High" ? "#EF4444" : name === "Medium" ? "#F59E0B" : "#10B981",
  }));

  const projData = [
    { year: "Year 0", revenue: 0 },
    { year: "Year 1", revenue: parseINR(a.financial_projections?.year1_revenue ?? "0") },
    { year: "Year 3", revenue: parseINR(a.financial_projections?.year3_revenue ?? "0") },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-xs text-slate-500">{validation.startup_name}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Radar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-4">📊 Score Radar</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: "#94A3B8", fontSize: 11 }} />
              <Radar
                name="Score"
                dataKey="value"
                stroke="#6366F1"
                fill="#6366F1"
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{ background: "#16163A", border: "1px solid #6366F120", borderRadius: 8 }}
                itemStyle={{ color: "#E2E8F0" }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Score Bars */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-4">📈 Score Breakdown</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={scoreBarData} layout="vertical" margin={{ left: -10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: "#64748B", fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#94A3B8", fontSize: 11 }} width={85} />
              <Tooltip
                contentStyle={{ background: "#16163A", border: "1px solid #6366F120", borderRadius: 8 }}
                itemStyle={{ color: "#E2E8F0" }}
                cursor={{ fill: "rgba(99,102,241,0.05)" }}
              />
              <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                {scoreBarData.map((entry, i) => (
                  <Cell key={i} fill={scoreColor(entry.score)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Revenue Projection */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-1">💰 Revenue Projection</h3>
          <p className="text-xs text-slate-500 mb-4">Estimated revenue growth trajectory</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={projData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="year" tick={{ fill: "#94A3B8", fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `₹${(v / 1e5).toFixed(0)}L`} tick={{ fill: "#94A3B8", fontSize: 10 }} />
              <Tooltip
                formatter={(v: number) => [`₹${(v / 1e5).toFixed(1)}L`, "Revenue"]}
                contentStyle={{ background: "#16163A", border: "1px solid #6366F120", borderRadius: 8 }}
                itemStyle={{ color: "#10B981" }}
              />
              <Line
                type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2.5}
                dot={{ fill: "#10B981", r: 5 }} activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Risk Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-1">⚠️ Risk Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Breakdown of identified risks by severity</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={riskPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                paddingAngle={3} dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={false}
              >
                {riskPieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "#16163A", border: "1px solid #6366F120", borderRadius: 8 }}
                itemStyle={{ color: "#E2E8F0" }}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "#94A3B8" }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Revenue Opportunities */}
      {a.revenue_opportunities?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-6">
          <h3 className="text-sm font-bold text-white mb-4">🌱 Revenue Opportunities</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {a.revenue_opportunities.map((opp, i) => (
              <div key={i} className="p-3 rounded-xl bg-emerald-500/08 border border-emerald-500/20 text-xs text-slate-300 flex gap-2">
                <span className="text-emerald-400 flex-shrink-0 mt-0.5">▶</span>
                <span>{opp}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function parseINR(value: string): number {
  const n = value.replace(/[^0-9.]/g, "");
  const num = parseFloat(n) || 0;
  if (/cr/i.test(value)) return num * 1e7;
  if (/lakh/i.test(value) || /l\b/i.test(value)) return num * 1e5;
  if (/k/i.test(value)) return num * 1e3;
  return num;
}
