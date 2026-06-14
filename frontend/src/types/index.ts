export interface StartupInput {
  startup_name: string;
  industry: string;
  target_audience: string;
  problem_statement: string;
  proposed_solution: string;
  business_model: string;
  location: string;
  stage: string;
}

export interface SwotAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface MarketAnalysis {
  tam: string;
  sam: string;
  som: string;
  trends: string[];
  customer_demand: string;
}

export interface Competitor {
  name: string;
  type: string;
  threat_level: "High" | "Medium" | "Low";
  notes: string;
}

export interface KeyRisk {
  risk: string;
  severity: "High" | "Medium" | "Low";
  mitigation: string;
}

export interface MvpDefinition {
  core_features: string[];
  timeline: string;
  budget_estimate: string;
  tech_stack_recommendation: string[];
}

export interface GoToMarket {
  phase1: string;
  phase2: string;
  phase3: string;
  channels: string[];
  partnerships: string[];
}

export interface InvestorFeedback {
  investable: string;
  scalable: string;
  defensible: string;
  recommended_funding_stage: string;
  target_investors: string[];
  pitch_strengths: string[];
  pitch_gaps: string[];
}

export interface LegalFormalities {
  recommended_entity: string;
  key_registrations: string[];
  sector_licenses: string[];
  compliance_checklist: string[];
  ip_strategy: string;
}

export interface GovernmentScheme {
  name: string;
  benefit: string;
  eligibility: string;
}

export interface StateScheme {
  state: string;
  scheme: string;
  benefit: string;
}

export interface GovernmentSupport {
  central_schemes: GovernmentScheme[];
  state_schemes: StateScheme[];
  funding_bodies: string[];
  incubators: string[];
}

export interface FinancialProjections {
  year1_revenue: string;
  year3_revenue: string;
  break_even: string;
  unit_economics: string;
  pricing_recommendation: string;
}

export interface AnalysisResult {
  overall_score: number;
  verdict: string;
  investment_score: number;
  market_score: number;
  competition_score: number;
  product_score: number;
  finance_score: number;
  risk_score: number;
  executive_summary: string;
  swot: SwotAnalysis;
  market_analysis: MarketAnalysis;
  competitors: Competitor[];
  revenue_opportunities: string[];
  key_risks: KeyRisk[];
  mvp_definition: MvpDefinition;
  go_to_market: GoToMarket;
  investor_feedback: InvestorFeedback;
  legal_formalities: LegalFormalities;
  government_support: GovernmentSupport;
  financial_projections: FinancialProjections;
  final_recommendation: string;
}

export interface AgentMessage {
  agent: string;
  content: string;
  role: string;
}

export interface Validation {
  id: number;
  startup_name: string;
  industry: string;
  target_audience: string;
  problem_statement: string;
  proposed_solution: string;
  business_model: string;
  location: string;
  stage: string;
  status: "pending" | "running" | "completed" | "failed";
  error_message?: string;
  overall_score?: number;
  investment_score?: number;
  market_score?: number;
  competition_score?: number;
  product_score?: number;
  finance_score?: number;
  risk_score?: number;
  verdict?: string;
  analysis?: AnalysisResult;
  conversation?: AgentMessage[];
  created_at: string;
  updated_at: string;
}

export interface ValidationListItem {
  id: number;
  startup_name: string;
  industry: string;
  status: string;
  overall_score?: number;
  verdict?: string;
  created_at: string;
}

export interface AgentInfo {
  name: string;
  role: string;
  avatar: string;
  color: string;
  description: string;
}
