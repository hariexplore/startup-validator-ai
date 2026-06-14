import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { getValidation } from "@/services/api";
import { AgentMessage, TypingIndicator } from "@/components/agents/AgentMessage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { agentColor, agentAvatar, agentDisplayName } from "@/lib/utils";

const AGENT_NAMES = [
  "CEO_Agent", "Market_Research_Agent", "Competitor_Agent",
  "Product_Strategy_Agent", "Finance_Agent", "Risk_Agent", "Investor_Agent",
];

export function Discussion() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const numId = Number(id);

  const { data: validation } = useQuery({
    queryKey: ["validation", numId],
    queryFn: () => getValidation(numId),
    refetchInterval: (q) => {
      const s = q.state.data?.status;
      return s === "pending" || s === "running" ? 3000 : false;
    },
    enabled: !!numId,
  });

  if (!numId) {
    return (
      <div className="max-w-4xl mx-auto glass-card p-12 text-center">
        <MessageSquare size={40} className="text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400">Select a validation to view its discussion</p>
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

  const isRunning = validation.status === "running" || validation.status === "pending";
  const messages = validation.conversation?.filter(
    (m) => !["User_Proxy"].includes(m.agent) || m.content.trim() !== ""
  ) ?? [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Agent Discussion</h1>
          <p className="text-xs text-slate-500">{validation.startup_name} — {messages.length} messages</p>
        </div>
      </div>

      {/* Agent Roster */}
      <div className="flex flex-wrap gap-2">
        {AGENT_NAMES.map((name) => {
          const color = agentColor(name);
          const avatar = agentAvatar(name);
          const display = agentDisplayName(name);
          const spoke = messages.some((m) => m.agent === name);
          return (
            <div
              key={name}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs transition-all"
              style={{
                backgroundColor: `${color}${spoke ? "18" : "08"}`,
                border: `1px solid ${color}${spoke ? "40" : "20"}`,
                color: spoke ? color : "#475569",
              }}
            >
              <span>{avatar}</span>
              <span className="font-medium">{display}</span>
              {spoke && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />}
            </div>
          );
        })}
      </div>

      {/* Messages */}
      {isRunning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-6 text-center"
        >
          <LoadingSpinner size={32} className="mx-auto mb-3" />
          <p className="text-sm text-slate-400">Advisory board discussion in progress...</p>
          <p className="text-xs text-slate-600 mt-1">Messages will appear here once the analysis completes</p>
        </motion.div>
      )}

      {messages.length === 0 && !isRunning && (
        <div className="glass-card p-12 text-center">
          <MessageSquare size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No messages available</p>
          <p className="text-slate-600 text-xs mt-1">The agent discussion will appear after analysis completes</p>
        </div>
      )}

      {messages.length > 0 && (
        <div className="glass-card p-6 space-y-4">
          <AnimatePresence>
            {messages.map((msg, i) => (
              <AgentMessage key={i} message={msg} index={i} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
