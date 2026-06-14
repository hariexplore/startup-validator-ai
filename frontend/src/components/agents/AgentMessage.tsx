import { motion } from "framer-motion";
import { agentAvatar, agentColor, agentDisplayName } from "@/lib/utils";
import type { AgentMessage as AgentMsg } from "@/types";

interface Props {
  message: AgentMsg;
  index: number;
}

const HIDDEN_AGENTS = ["User_Proxy", "GroupChatManager"];

export function AgentMessage({ message, index }: Props) {
  if (HIDDEN_AGENTS.includes(message.agent) && message.content.trim() === "") {
    return null;
  }

  const color = agentColor(message.agent);
  const avatar = agentAvatar(message.agent);
  const name = agentDisplayName(message.agent);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      className="flex gap-3 group"
    >
      {/* Avatar */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-base mt-0.5"
        style={{ backgroundColor: `${color}18`, border: `1px solid ${color}40` }}
      >
        {avatar}
      </div>

      {/* Bubble */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-bold" style={{ color }}>
            {name}
          </span>
          <span className="text-[10px] text-slate-600 uppercase tracking-wide">
            {message.agent.replace(/_/g, " ")}
          </span>
        </div>
        <div
          className="rounded-2xl rounded-tl-sm p-4 text-sm leading-relaxed text-slate-300 whitespace-pre-wrap"
          style={{
            backgroundColor: `${color}09`,
            border: `1px solid ${color}20`,
          }}
        >
          {message.content || <span className="text-slate-600 italic">No content</span>}
        </div>
      </div>
    </motion.div>
  );
}

export function TypingIndicator({ agentName }: { agentName?: string }) {
  const color = agentName ? agentColor(agentName) : "#6366F1";
  const avatar = agentName ? agentAvatar(agentName) : "🤖";
  const name = agentName ? agentDisplayName(agentName) : "Agent";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="flex gap-3"
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-base"
        style={{ backgroundColor: `${color}18`, border: `1px solid ${color}40` }}
      >
        {avatar}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-bold" style={{ color }}>{name}</span>
          <span className="text-[10px] text-slate-500 animate-pulse">thinking...</span>
        </div>
        <div
          className="rounded-2xl rounded-tl-sm px-4 py-3 inline-flex gap-1.5 items-center"
          style={{ backgroundColor: `${color}09`, border: `1px solid ${color}20` }}
        >
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: color }}
              animate={{ y: [0, -6, 0] }}
              transition={{ delay: i * 0.2, duration: 0.8, repeat: Infinity }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
