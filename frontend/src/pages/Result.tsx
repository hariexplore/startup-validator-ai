import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft, Download, RefreshCw, CheckCircle, Clock, XCircle,
  TrendingUp, Shield, Star, AlertTriangle, Zap, Building2,
  Users, MapPin, Target, ChevronRight, ExternalLink,
} from "lucide-react";
import { getValidation, getReportUrl } from "@/services/api";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { AgentMessage, TypingIndicator } from "@/components/agents/AgentMessage";
import {
  scoreColor, verdictColor, scoreLabel, severityColor, formatDate,
} from "@/lib/utils";
import type { Validation } from "@/types";

const BASE = "/startup";

export function Result() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const numId = Number(id);

  const { data: validation, refetch } = useQuery({
    queryKey: ["validation", numId],
    queryFn: () => getValidation(numId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "pending" || status === "running" ? 3000 : false;
    },
    enabled: !!numId,
  });

  if (!validation) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size={40} />
      </div>
    );
  }

  const isLoading = validation.status === "pending" || validation.status === "running";
  const isCompleted = validation.status === "completed";
  const isFailed = validation.status === "failed";
  const a = validation.analysis;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost">
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white">{validation.startup_name}</h1>
            <Badge color={isCompleted ? "#10B981" : isLoading ? "#F59E0B" : "#EF4444"}>
              {validation.status}
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            {validation.industry} • {validation.stage} • {validation.location} • {formatDate(validation.created_at)}
          </p>
        </div>
        {isCompleted && (
          <a href={getReportUrl(numId)} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm">
            <Download size={14} /> PDF Report
          </a>
        )}
      </div>

      {/* Loading state */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-8 text-center"
        >
          <div className="flex justify-center mb-4">
            <div className="relative">
              <LoadingSpinner size={56} color="#6366F1" />
              <span className="absolute inset-0 flex items-center justify-center text-xl">🤖</span>
            </div>
          </div>
          <h2 className="text-lg font-bold text-white mb-2">Advisory Board in Session</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
            7 AI agents are analyzing your startup idea. This typically takes 2-5 minutes.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
            {[
              { name: "Market Research", avatar: "📊", color: "#0EA5E9" },
              { name: "Competitor Intel", avatar: "🔍", color: "#8B5CF6" },
              { name: "Product Strategy", avatar: "🚀", color: "#10B981" },
              { name: "Finance Agent", avatar: "💰", color: "#F59E0B" },
            ].map((a) => (
              <div key={a.name} className="flex flex-col items-center gap-2 p-3 rounded-xl"
                style={{ backgroundColor: `${a.color}10`, border: `1px solid ${a.color}25` }}>
                <span className="text-xl">{a.avatar}</span>
                <span className="text-[10px] text-slate-400 text-center">{a.name}</span>
                <TypingIndicator agentName={a.name} />
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-600 mt-6">Auto-refreshing every 3 seconds...</p>
        </motion.div>
      )}

      {/* Failed state */}
      {isFailed && (
        <div className="glass-card p-8 text-center border-red-500/20">
          <XCircle size={40} className="text-red-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white mb-2">Analysis Failed</h2>
          <p className="text-slate-400 text-sm mb-4">{validation.error_message || "An unexpected error occurred"}</p>
          <button onClick={() => refetch()} className="btn-primary">
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* Results */}
      {isCompleted && a && (
        <div className="space-y-6">
          {/* Verdict Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative overflow-hidden rounded-2xl p-6 border"
            style={{
              backgroundColor: `${verdictColor(validation.verdict ?? "")}10`,
              borderColor: `${verdictColor(validation.verdict ?? "")}30`,
            }}
          >
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div>
                <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Advisory Board Verdict</p>
                <h2
                  className="text-2xl font-extrabold mb-2"
                  style={{ color: verdictColor(validation.verdict ?? "") }}
                >
                  {validation.verdict}
                </h2>
                <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                  {a.executive_summary?.slice(0, 250)}...
                </p>
              </div>
              <ScoreRing score={Math.round(validation.overall_score ?? 0)} size={130} label="Overall" />
            </div>
          </motion.div>

          {/* Score Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              { label: "Investment", value: validation.investment_score },
              { label: "Market", value: validation.market_score },
              { label: "Competition", value: validation.competition_score },
              { label: "Product", value: validation.product_score },
              { label: "Finance", value: validation.finance_score },
              { label: "Risk", value: validation.risk_score },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="glass-card p-4 flex flex-col items-center"
              >
                <ScoreRing score={Math.round(s.value ?? 0)} size={72} strokeWidth={5} />
                <p className="text-xs text-slate-400 mt-2 text-center">{s.label}</p>
                <p className="text-[10px] font-semibold mt-0.5" style={{ color: scoreColor(s.value ?? 0) }}>
                  {scoreLabel(s.value ?? 0)}
                </p>
              </motion.div>
            ))}
          </div>

          {/* SWOT */}
          {a.swot && (
            <SectionCard title="SWOT Analysis" emoji="🎯">
              <div className="grid grid-cols-2 gap-3">
                {(["strengths", "weaknesses", "opportunities", "threats"] as const).map((key) => {
                  const cfg = {
                    strengths: { label: "Strengths", emoji: "💪", color: "#10B981" },
                    weaknesses: { label: "Weaknesses", emoji: "⚠️", color: "#F59E0B" },
                    opportunities: { label: "Opportunities", emoji: "🌟", color: "#6366F1" },
                    threats: { label: "Threats", emoji: "⚡", color: "#EF4444" },
                  }[key];
                  return (
                    <div
                      key={key}
                      className="rounded-xl p-4"
                      style={{ backgroundColor: `${cfg.color}08`, border: `1px solid ${cfg.color}20` }}
                    >
                      <p className="text-xs font-bold mb-2" style={{ color: cfg.color }}>
                        {cfg.emoji} {cfg.label}
                      </p>
                      <ul className="space-y-1.5">
                        {a.swot[key].map((item, i) => (
                          <li key={i} className="text-xs text-slate-300 flex gap-2">
                            <span style={{ color: cfg.color }} className="mt-0.5 flex-shrink-0">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {/* Market Analysis */}
          {a.market_analysis && (
            <SectionCard title="Market Opportunity" emoji="📊">
              <div className="grid grid-cols-3 gap-4 mb-4">
                {[
                  { label: "TAM", value: a.market_analysis.tam, color: "#6366F1" },
                  { label: "SAM", value: a.market_analysis.sam, color: "#8B5CF6" },
                  { label: "SOM", value: a.market_analysis.som, color: "#10B981" },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl p-4 text-center"
                    style={{ backgroundColor: `${m.color}10`, border: `1px solid ${m.color}20` }}>
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: m.color }}>{m.label}</p>
                    <p className="text-sm font-bold text-white leading-tight">{m.value}</p>
                  </div>
                ))}
              </div>
              {a.market_analysis.trends.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 mb-2">Key Trends:</p>
                  <div className="flex flex-wrap gap-2">
                    {a.market_analysis.trends.map((t, i) => (
                      <span key={i} className="tag text-brand-400 bg-brand-500/10 border border-brand-500/20">{t}</span>
                    ))}
                  </div>
                </div>
              )}
            </SectionCard>
          )}

          {/* Competitors */}
          {a.competitors?.length > 0 && (
            <SectionCard title="Competitive Landscape" emoji="🔍">
              <div className="space-y-2">
                {a.competitors.map((c, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-glass border border-glass-border">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-sm flex-shrink-0 font-bold text-purple-400">
                      {c.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-white">{c.name}</span>
                        <Badge color={c.type === "Direct" ? "#EF4444" : "#F59E0B"}>{c.type}</Badge>
                        <Badge color={severityColor(c.threat_level)}>{c.threat_level} threat</Badge>
                      </div>
                      <p className="text-xs text-slate-400">{c.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {/* Key Risks */}
          {a.key_risks?.length > 0 && (
            <SectionCard title="Key Risks" emoji="⚠️">
              <div className="space-y-3">
                {a.key_risks.map((r, i) => (
                  <div key={i} className="rounded-xl p-4 border"
                    style={{
                      backgroundColor: `${severityColor(r.severity)}08`,
                      borderColor: `${severityColor(r.severity)}25`,
                    }}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-semibold text-white">{r.risk}</p>
                      <Badge color={severityColor(r.severity)} className="flex-shrink-0">{r.severity}</Badge>
                    </div>
                    <p className="text-xs text-slate-400"><strong className="text-slate-300">Mitigation:</strong> {r.mitigation}</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {/* MVP */}
          {a.mvp_definition && (
            <SectionCard title="MVP Definition" emoji="🚀">
              <div className="grid lg:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-400 mb-2">Core Features:</p>
                  <ul className="space-y-1.5">
                    {a.mvp_definition.core_features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                        <CheckCircle size={12} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <InfoRow label="Timeline" value={a.mvp_definition.timeline} />
                  <InfoRow label="Budget Estimate" value={a.mvp_definition.budget_estimate} />
                  <div>
                    <p className="text-[10px] text-slate-500 mb-1">Tech Stack:</p>
                    <div className="flex flex-wrap gap-1">
                      {a.mvp_definition.tech_stack_recommendation.map((t, i) => (
                        <span key={i} className="tag text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </SectionCard>
          )}

          {/* Go-To-Market */}
          {a.go_to_market && (
            <SectionCard title="Go-To-Market Strategy" emoji="🗺️">
              <div className="space-y-3">
                {[
                  { label: "Phase 1 (0-6 months)", value: a.go_to_market.phase1, color: "#6366F1" },
                  { label: "Phase 2 (6-18 months)", value: a.go_to_market.phase2, color: "#8B5CF6" },
                  { label: "Phase 3 (18-36 months)", value: a.go_to_market.phase3, color: "#EC4899" },
                ].map((p, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-1 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                    <div>
                      <p className="text-xs font-bold mb-1" style={{ color: p.color }}>{p.label}</p>
                      <p className="text-sm text-slate-300">{p.value}</p>
                    </div>
                  </div>
                ))}
                <div className="flex flex-wrap gap-2 mt-3">
                  {a.go_to_market.channels.map((c, i) => (
                    <span key={i} className="tag text-blue-400 bg-blue-500/10 border border-blue-500/20">{c}</span>
                  ))}
                </div>
              </div>
            </SectionCard>
          )}

          {/* Investor Feedback */}
          {a.investor_feedback && (
            <SectionCard title="Investor Perspective" emoji="🏦">
              <div className="grid lg:grid-cols-3 gap-4 mb-4">
                {[
                  { label: "Investable?", value: a.investor_feedback.investable },
                  { label: "Scalable?", value: a.investor_feedback.scalable },
                  { label: "Defensible?", value: a.investor_feedback.defensible },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl p-3 text-center bg-glass border border-glass-border">
                    <p className="text-[10px] text-slate-500 mb-1">{item.label}</p>
                    <p className={`text-sm font-bold ${
                      item.value === "Yes" ? "text-emerald-400" :
                      item.value === "No" ? "text-red-400" : "text-amber-400"
                    }`}>{item.value}</p>
                  </div>
                ))}
              </div>
              <InfoRow label="Recommended Stage" value={a.investor_feedback.recommended_funding_stage} />
              <div className="mt-3">
                <p className="text-xs text-slate-500 mb-2">Target Investors:</p>
                <div className="flex flex-wrap gap-1">
                  {a.investor_feedback.target_investors.map((inv, i) => (
                    <span key={i} className="tag text-pink-400 bg-pink-500/10 border border-pink-500/20">{inv}</span>
                  ))}
                </div>
              </div>
            </SectionCard>
          )}

          {/* Legal Formalities */}
          {a.legal_formalities && (
            <SectionCard title="Legal Formalities (India)" emoji="⚖️">
              <div className="grid lg:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-semibold text-slate-300 mb-2">Recommended Entity</p>
                  <div className="rounded-xl p-3 bg-red-500/08 border border-red-500/20 mb-3">
                    <p className="text-sm text-slate-200">{a.legal_formalities.recommended_entity}</p>
                  </div>
                  <p className="text-xs font-semibold text-slate-300 mb-2">Key Registrations</p>
                  <ul className="space-y-1">
                    {a.legal_formalities.key_registrations.map((r, i) => (
                      <li key={i} className="flex gap-2 text-xs text-slate-300">
                        <span className="text-red-400">▶</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-300 mb-2">Compliance Checklist</p>
                  <ul className="space-y-1">
                    {a.legal_formalities.compliance_checklist.map((r, i) => (
                      <li key={i} className="flex gap-2 text-xs text-slate-300">
                        <CheckCircle size={10} className="text-emerald-400 mt-0.5 flex-shrink-0" /> {r}
                      </li>
                    ))}
                  </ul>
                  {a.legal_formalities.ip_strategy && (
                    <div className="mt-3 p-3 rounded-xl bg-glass border border-glass-border">
                      <p className="text-[10px] font-semibold text-slate-400 mb-1">IP Strategy</p>
                      <p className="text-xs text-slate-300">{a.legal_formalities.ip_strategy}</p>
                    </div>
                  )}
                </div>
              </div>
            </SectionCard>
          )}

          {/* Government Support */}
          {a.government_support && (
            <SectionCard title="Government Support (India)" emoji="🏛️">
              <div className="space-y-4">
                {a.government_support.central_schemes?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-brand-400 mb-3">🇮🇳 Central Government Schemes</p>
                    <div className="space-y-2">
                      {a.government_support.central_schemes.map((s, i) => (
                        <div key={i} className="p-3 rounded-xl bg-brand-500/08 border border-brand-500/20">
                          <p className="text-xs font-semibold text-white mb-0.5">{s.name}</p>
                          <p className="text-xs text-slate-300 mb-1">{s.benefit}</p>
                          <p className="text-[10px] text-slate-500">Eligibility: {s.eligibility}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {a.government_support.state_schemes?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-emerald-400 mb-3">🏛️ State Government Schemes</p>
                    <div className="grid lg:grid-cols-2 gap-2">
                      {a.government_support.state_schemes.map((s, i) => (
                        <div key={i} className="p-3 rounded-xl bg-emerald-500/08 border border-emerald-500/20">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="tag text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">{s.state}</span>
                            <span className="text-xs font-semibold text-white">{s.scheme}</span>
                          </div>
                          <p className="text-xs text-slate-400">{s.benefit}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </SectionCard>
          )}

          {/* Financial Projections */}
          {a.financial_projections && (
            <SectionCard title="Financial Projections" emoji="💰">
              <div className="grid lg:grid-cols-3 gap-4">
                <div className="rounded-xl p-4 bg-brand-500/10 border border-brand-500/20">
                  <p className="text-xs text-slate-400 mb-1">Year 1 Revenue</p>
                  <p className="text-lg font-bold text-brand-400">{a.financial_projections.year1_revenue}</p>
                </div>
                <div className="rounded-xl p-4 bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-xs text-slate-400 mb-1">Year 3 Revenue</p>
                  <p className="text-lg font-bold text-emerald-400">{a.financial_projections.year3_revenue}</p>
                </div>
                <div className="rounded-xl p-4 bg-amber-500/10 border border-amber-500/20">
                  <p className="text-xs text-slate-400 mb-1">Break-Even</p>
                  <p className="text-lg font-bold text-amber-400">{a.financial_projections.break_even}</p>
                </div>
              </div>
              <div className="grid lg:grid-cols-2 gap-4 mt-4">
                <InfoRow label="Unit Economics" value={a.financial_projections.unit_economics} />
                <InfoRow label="Pricing Strategy" value={a.financial_projections.pricing_recommendation} />
              </div>
            </SectionCard>
          )}

          {/* Final Recommendation */}
          {a.final_recommendation && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 border-brand-500/20"
            >
              <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                <span>📋</span> Final Recommendation
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {a.final_recommendation}
              </p>
            </motion.div>
          )}

          {/* Discussion Link */}
          {validation.conversation && validation.conversation.length > 0 && (
            <button
              onClick={() => navigate(`${BASE}/discussion/${numId}`)}
              className="w-full glass-card p-4 hover:border-brand-500/30 cursor-pointer transition-all group flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-lg">
                💬
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-semibold text-white">View Agent Discussion</p>
                <p className="text-xs text-slate-500">{validation.conversation.length} messages from the advisory board</p>
              </div>
              <ChevronRight size={16} className="text-slate-500 group-hover:text-brand-400 transition-colors" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function SectionCard({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6"
    >
      <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
        <span>{emoji}</span> {title}
      </h3>
      {children}
    </motion.div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] text-slate-500 mb-0.5">{label}</p>
      <p className="text-sm text-slate-200">{value}</p>
    </div>
  );
}
