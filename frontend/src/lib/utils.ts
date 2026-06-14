import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function scoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 50) return "Average";
  if (score >= 35) return "Weak";
  return "Poor";
}

export function scoreColor(score: number): string {
  if (score >= 75) return "#10B981";
  if (score >= 55) return "#22D3EE";
  if (score >= 40) return "#F59E0B";
  return "#EF4444";
}

export function verdictColor(verdict: string): string {
  switch (verdict) {
    case "Strong Opportunity": return "#10B981";
    case "Promising but Needs Work": return "#F59E0B";
    case "High Risk": return "#F97316";
    case "Not Recommended": return "#EF4444";
    default: return "#94A3B8";
  }
}

export function severityColor(severity: string): string {
  switch (severity) {
    case "High": return "#EF4444";
    case "Medium": return "#F59E0B";
    case "Low": return "#10B981";
    default: return "#94A3B8";
  }
}

export function agentColor(agentName: string): string {
  const map: Record<string, string> = {
    CEO_Agent: "#6366F1",
    Market_Research_Agent: "#0EA5E9",
    Competitor_Agent: "#8B5CF6",
    Product_Strategy_Agent: "#10B981",
    Finance_Agent: "#F59E0B",
    Risk_Agent: "#EF4444",
    Investor_Agent: "#EC4899",
    User_Proxy: "#64748B",
    GroupChatManager: "#64748B",
  };
  return map[agentName] ?? "#6366F1";
}

export function agentAvatar(agentName: string): string {
  const map: Record<string, string> = {
    CEO_Agent: "👔",
    Market_Research_Agent: "📊",
    Competitor_Agent: "🔍",
    Product_Strategy_Agent: "🚀",
    Finance_Agent: "💰",
    Risk_Agent: "⚖️",
    Investor_Agent: "🏦",
    User_Proxy: "👤",
    GroupChatManager: "🤖",
  };
  return map[agentName] ?? "🤖";
}

export function agentDisplayName(agentName: string): string {
  const map: Record<string, string> = {
    CEO_Agent: "CEO Agent",
    Market_Research_Agent: "Market Research",
    Competitor_Agent: "Competitor Intel",
    Product_Strategy_Agent: "Product Strategy",
    Finance_Agent: "Finance Agent",
    Risk_Agent: "Risk & Legal",
    Investor_Agent: "Investor Agent",
    User_Proxy: "System",
    GroupChatManager: "Orchestrator",
  };
  return map[agentName] ?? agentName;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
