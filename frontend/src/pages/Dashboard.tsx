import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Zap, TrendingUp, CheckCircle2, Clock, AlertTriangle, ArrowRight,
  Rocket, Star, Users, Target,
} from "lucide-react";
import { getValidations } from "@/services/api";
import { scoreColor, verdictColor, formatDate } from "@/lib/utils";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { Badge } from "@/components/ui/Badge";

const BASE = "/startup";

const AGENTS = [
  { name: "CEO Agent", avatar: "👔", role: "Strategic Lead", color: "#6366F1" },
  { name: "Market Research", avatar: "📊", role: "Market Analyst", color: "#0EA5E9" },
  { name: "Competitor Intel", avatar: "🔍", role: "Competitive Intelligence", color: "#8B5CF6" },
  { name: "Product Strategy", avatar: "🚀", role: "Product Strategist", color: "#10B981" },
  { name: "Finance Agent", avatar: "💰", role: "Financial Analyst", color: "#F59E0B" },
  { name: "Risk & Legal", avatar: "⚖️", role: "Risk Advisor", color: "#EF4444" },
  { name: "Investor Agent", avatar: "🏦", role: "Venture Capitalist", color: "#EC4899" },
];

export function Dashboard() {
  const navigate = useNavigate();
  const { data: validations } = useQuery({
    queryKey: ["validations"],
    queryFn: getValidations,
  });

  const completed = validations?.filter((v) => v.status === "completed") ?? [];
  const running = validations?.filter((v) => v.status === "running" || v.status === "pending") ?? [];
  const avgScore =
    completed.length > 0
      ? Math.round(completed.reduce((s, v) => s + (v.overall_score ?? 0), 0) / completed.length)
      : 0;
  const recent = validations?.slice(0, 5) ?? [];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900/80 via-surface-card to-purple-900/40 border border-brand-500/20 p-8"
      >
        <div className="absolute inset-0 bg-hero-glow opacity-60" />
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="tag text-brand-400 bg-brand-500/10 border border-brand-500/20">
                  🇮🇳 India-First Platform
                </span>
                <span className="tag text-purple-400 bg-purple-500/10 border border-purple-500/20">
                  AutoGen Powered
                </span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-extrabold text-white leading-tight mb-3">
                Your AI Startup <br />
                <span className="gradient-text">Advisory Board</span>
              </h1>
              <p className="text-slate-400 text-sm max-w-lg leading-relaxed">
                7 specialized AI agents analyze your startup idea — market research, competitor mapping,
                financial modeling, legal guidance, and investor feedback — all tailored for the Indian ecosystem.
              </p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => navigate(`${BASE}/validate`)}
                className="btn-primary text-base px-8 py-4 glow-indigo"
              >
                <Zap size={18} />
                Validate Your Idea
              </button>
            </div>
          </div>

          {/* Agent Avatars */}
          <div className="flex items-center gap-3 mt-6">
            <span className="text-xs text-slate-500">Advisory Board:</span>
            <div className="flex -space-x-2">
              {AGENTS.map((a) => (
                <div
                  key={a.name}
                  title={`${a.avatar} ${a.name}`}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm border border-surface/50 transition-transform hover:scale-110 hover:z-10"
                  style={{ backgroundColor: `${a.color}20`, borderColor: `${a.color}40` }}
                >
                  {a.avatar}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Validations",
            value: validations?.length ?? 0,
            icon: Target,
            color: "#6366F1",
            sub: "All time",
          },
          {
            label: "Completed",
            value: completed.length,
            icon: CheckCircle2,
            color: "#10B981",
            sub: "Fully analyzed",
          },
          {
            label: "In Progress",
            value: running.length,
            icon: Clock,
            color: "#F59E0B",
            sub: "Running now",
          },
          {
            label: "Avg Score",
            value: avgScore,
            icon: Star,
            color: "#EC4899",
            sub: "Out of 100",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-400">{stat.label}</span>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${stat.color}18` }}
              >
                <stat.icon size={16} style={{ color: stat.color }} />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mb-1" style={{ color: stat.color }}>
              {stat.value}
            </p>
            <p className="text-xs text-slate-500">{stat.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Validations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass-card p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Recent Validations</h2>
              <p className="section-subtitle">Click any row to view details</p>
            </div>
            <button onClick={() => navigate(`${BASE}/history`)} className="btn-ghost text-xs">
              View All <ArrowRight size={12} />
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Rocket size={40} className="text-slate-600 mb-3" />
              <p className="text-slate-500 text-sm">No validations yet</p>
              <p className="text-slate-600 text-xs mt-1">Submit your first startup idea to get started</p>
              <button
                onClick={() => navigate(`${BASE}/validate`)}
                className="btn-primary mt-4 text-sm"
              >
                <Zap size={14} /> Start Validating
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map((v, i) => (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.06 }}
                  onClick={() => navigate(`${BASE}/result/${v.id}`)}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-glass border border-glass-border hover:border-brand-500/30 hover:bg-glass-hover cursor-pointer transition-all duration-200 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-lg flex-shrink-0">
                    {v.industry.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{v.startup_name}</p>
                    <p className="text-xs text-slate-500 truncate">{v.industry}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {v.overall_score !== undefined && v.overall_score !== null ? (
                      <span className="text-sm font-bold" style={{ color: scoreColor(v.overall_score) }}>
                        {v.overall_score.toFixed(0)}
                      </span>
                    ) : null}
                    <StatusBadge status={v.status} />
                    <ArrowRight size={14} className="text-slate-600 group-hover:text-brand-400 transition-colors" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Agent Roster */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h2 className="section-title mb-1">Advisory Board</h2>
          <p className="section-subtitle mb-5">7 specialized AI agents</p>
          <div className="space-y-3">
            {AGENTS.map((agent, i) => (
              <motion.div
                key={agent.name}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.05 }}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-glass transition-all duration-200"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                  style={{ backgroundColor: `${agent.color}18`, border: `1px solid ${agent.color}30` }}
                >
                  {agent.avatar}
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{agent.name}</p>
                  <p className="text-[10px] text-slate-500">{agent.role}</p>
                </div>
                <div
                  className="ml-auto w-2 h-2 rounded-full"
                  style={{ backgroundColor: agent.color }}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* How It Works */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-6"
      >
        <h2 className="section-title mb-6">How It Works</h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { step: "01", title: "Submit Idea", desc: "Fill in your startup details", icon: "✍️" },
            { step: "02", title: "CEO Initiates", desc: "Board discussion begins", icon: "👔" },
            { step: "03", title: "Agents Analyze", desc: "7 agents debate & evaluate", icon: "🔍" },
            { step: "04", title: "Score Generated", desc: "Comprehensive 0-100 scoring", icon: "📊" },
            { step: "05", title: "Full Report", desc: "PDF export with action plan", icon: "📋" },
          ].map((item, i) => (
            <div key={item.step} className="relative flex flex-col items-center text-center">
              {i < 4 && (
                <div className="hidden lg:block absolute top-6 left-[60%] w-[80%] h-px bg-gradient-to-r from-brand-500/40 to-transparent" />
              )}
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-xl mb-3 relative z-10">
                {item.icon}
              </div>
              <span className="text-[10px] font-bold text-brand-400 mb-1">{item.step}</span>
              <p className="text-xs font-semibold text-white mb-1">{item.title}</p>
              <p className="text-[10px] text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { color: string; label: string }> = {
    pending: { color: "#94A3B8", label: "Pending" },
    running: { color: "#F59E0B", label: "Running" },
    completed: { color: "#10B981", label: "Done" },
    failed: { color: "#EF4444", label: "Failed" },
  };
  const cfg = map[status] ?? map.pending;
  return <Badge color={cfg.color}>{cfg.label}</Badge>;
}
