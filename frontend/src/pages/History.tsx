import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Clock, CheckCircle2, XCircle, Loader2, ArrowRight, BarChart3, MessageSquare } from "lucide-react";
import { getValidations } from "@/services/api";
import { scoreColor, verdictColor, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

const BASE = "/startup";

export function History() {
  const navigate = useNavigate();
  const { data: validations, isLoading } = useQuery({
    queryKey: ["validations"],
    queryFn: getValidations,
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Validation History</h1>
        <p className="text-slate-400 text-sm">All your startup analyses</p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="text-brand-500 animate-spin" />
        </div>
      )}

      {!isLoading && (!validations || validations.length === 0) && (
        <div className="glass-card p-16 text-center">
          <Clock size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg font-semibold mb-2">No validations yet</p>
          <p className="text-slate-600 text-sm mb-6">Submit your first startup idea to get expert AI feedback</p>
          <button onClick={() => navigate(`${BASE}/validate`)} className="btn-primary">
            Start Validating
          </button>
        </div>
      )}

      {validations && validations.length > 0 && (
        <div className="space-y-3">
          {validations.map((v, i) => (
            <motion.div
              key={v.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass-card-hover p-5 cursor-pointer group"
              onClick={() => navigate(`${BASE}/result/${v.id}`)}
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-base font-bold flex-shrink-0 ${
                  v.status === "completed" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" :
                  v.status === "failed" ? "bg-red-500/10 border border-red-500/20 text-red-400" :
                  "bg-brand-500/10 border border-brand-500/20 text-brand-400"
                }`}>
                  {v.industry.slice(0, 2).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-white">{v.startup_name}</span>
                    <StatusIcon status={v.status} />
                    {v.verdict && (
                      <span className="text-xs font-medium" style={{ color: verdictColor(v.verdict) }}>
                        {v.verdict}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{v.industry}</span>
                    <span>•</span>
                    <span>{formatDate(v.created_at)}</span>
                  </div>
                </div>

                {/* Score */}
                {v.overall_score !== undefined && v.overall_score !== null && (
                  <div className="text-center flex-shrink-0">
                    <p className="text-2xl font-bold" style={{ color: scoreColor(v.overall_score) }}>
                      {v.overall_score.toFixed(0)}
                    </p>
                    <p className="text-[10px] text-slate-500">score</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {v.status === "completed" && (
                    <>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`${BASE}/analytics/${v.id}`); }}
                        className="w-8 h-8 rounded-lg bg-glass border border-glass-border hover:border-brand-500/30 flex items-center justify-center text-slate-400 hover:text-brand-400 transition-colors"
                        title="Analytics"
                      >
                        <BarChart3 size={14} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`${BASE}/discussion/${v.id}`); }}
                        className="w-8 h-8 rounded-lg bg-glass border border-glass-border hover:border-brand-500/30 flex items-center justify-center text-slate-400 hover:text-brand-400 transition-colors"
                        title="Discussion"
                      >
                        <MessageSquare size={14} />
                      </button>
                    </>
                  )}
                  <ArrowRight size={16} className="text-slate-600 group-hover:text-brand-400 transition-colors" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "completed") return <CheckCircle2 size={14} className="text-emerald-400" />;
  if (status === "failed") return <XCircle size={14} className="text-red-400" />;
  return <Loader2 size={14} className="text-amber-400 animate-spin" />;
}
