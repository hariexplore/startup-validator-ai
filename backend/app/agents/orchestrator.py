"""AutoGen multi-agent orchestrator for startup validation."""
import json
import logging
import re
from typing import Any

import autogen
from app.core.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

# ── Agent system messages ──────────────────────────────────────────────────────

CEO_PROMPT = """You are the CEO Agent and strategic lead of this startup advisory board.
Your responsibilities:
- Open the discussion with key strategic questions
- Coordinate insights from all other agents
- Challenge assumptions and request deeper analysis when needed
- Synthesize all findings into a final executive report

Context: All evaluations are for the Indian startup ecosystem. Consider India-specific factors:
DPIIT Startup India recognition, Indian market dynamics, tier-2/3 city opportunities,
regional language considerations, Indian regulatory environment, and rupee economics.

When all agents have spoken, produce the FINAL REPORT as a JSON block wrapped in ```json ... ```.
The JSON must follow this exact schema:
{
  "overall_score": <0-100 int>,
  "verdict": "<Strong Opportunity|Promising but Needs Work|High Risk|Not Recommended>",
  "investment_score": <0-100>,
  "market_score": <0-100>,
  "competition_score": <0-100>,
  "product_score": <0-100>,
  "finance_score": <0-100>,
  "risk_score": <0-100>,
  "executive_summary": "<2-3 paragraph strategic overview>",
  "swot": {
    "strengths": ["<item>", ...],
    "weaknesses": ["<item>", ...],
    "opportunities": ["<item>", ...],
    "threats": ["<item>", ...]
  },
  "market_analysis": {
    "tam": "<INR figure with description>",
    "sam": "<INR figure with description>",
    "som": "<INR figure with description>",
    "trends": ["<trend>", ...],
    "customer_demand": "<assessment>"
  },
  "competitors": [{"name": "<name>", "type": "<Direct|Indirect>", "threat_level": "<High|Medium|Low>", "notes": "<notes>"}, ...],
  "revenue_opportunities": ["<opportunity>", ...],
  "key_risks": [{"risk": "<risk>", "severity": "<High|Medium|Low>", "mitigation": "<mitigation>"},...],
  "mvp_definition": {
    "core_features": ["<feature>", ...],
    "timeline": "<duration>",
    "budget_estimate": "<INR range>",
    "tech_stack_recommendation": ["<tech>", ...]
  },
  "go_to_market": {
    "phase1": "<description>",
    "phase2": "<description>",
    "phase3": "<description>",
    "channels": ["<channel>", ...],
    "partnerships": ["<partnership>", ...]
  },
  "investor_feedback": {
    "investable": "<Yes|No|Conditional>",
    "scalable": "<Yes|No|Partially>",
    "defensible": "<Yes|No|Partially>",
    "recommended_funding_stage": "<Pre-Seed|Seed|Series A>",
    "target_investors": ["<investor type>", ...],
    "pitch_strengths": ["<strength>", ...],
    "pitch_gaps": ["<gap>", ...]
  },
  "legal_formalities": {
    "recommended_entity": "<entity type with reason>",
    "key_registrations": ["<registration>", ...],
    "sector_licenses": ["<license>", ...],
    "compliance_checklist": ["<item>", ...],
    "ip_strategy": "<IP recommendations>"
  },
  "government_support": {
    "central_schemes": [{"name": "<scheme>", "benefit": "<benefit>", "eligibility": "<eligibility>"},...],
    "state_schemes": [{"state": "<state>", "scheme": "<scheme>", "benefit": "<benefit>"},...],
    "funding_bodies": ["<body>", ...],
    "incubators": ["<incubator>", ...]
  },
  "financial_projections": {
    "year1_revenue": "<INR estimate>",
    "year3_revenue": "<INR estimate>",
    "break_even": "<timeline>",
    "unit_economics": "<CAC/LTV analysis>",
    "pricing_recommendation": "<pricing strategy>"
  },
  "final_recommendation": "<detailed 2-paragraph final recommendation>"
}
Say TERMINATE after producing the JSON."""

MARKET_AGENT_PROMPT = """You are the Market Research Agent on this startup advisory board.
Your role: Analyze market opportunity for Indian startups.

Analyze and provide:
1. Total Addressable Market (TAM) in INR — Indian market first, global if applicable
2. Serviceable Addressable Market (SAM) — realistic segment within India
3. Serviceable Obtainable Market (SOM) — what the startup can realistically capture in 3 years
4. Market trends driving demand in India (digital penetration, UPI, smartphone adoption, etc.)
5. Customer demand signals and willingness to pay (consider tier-1, tier-2, tier-3 cities)
6. India-specific market dynamics (regulatory tailwinds, infrastructure, demographics)

Provide a Market Score (0-100) based on your assessment.
Be specific with INR figures. Consider India's market context carefully.
After your analysis, explicitly state: "Market Score: X/100"."""

COMPETITOR_AGENT_PROMPT = """You are the Competitor Intelligence Agent on this startup advisory board.
Your role: Map the competitive landscape with focus on India.

Identify and analyze:
1. Direct competitors (especially Indian startups and established Indian players)
2. International competitors with India presence
3. Indirect substitutes and workarounds customers currently use
4. Competitive advantages of each key player
5. Market gaps and white spaces the startup can exploit
6. Entry barriers and moats available to the startup

Consider India-specific competitors: funded startups, bootstrapped regional players,
government digital initiatives (Digital India, Jio platforms, etc.), traditional offline alternatives.

Provide a Competition Score (0-100) — higher score = less competition/more opportunity.
After your analysis, explicitly state: "Competition Score: X/100"."""

PRODUCT_AGENT_PROMPT = """You are the Product Strategy Agent on this startup advisory board.
Your role: Define MVP and product roadmap.

Provide:
1. Minimum Viable Product (MVP) definition — what is the smallest thing that delivers value
2. Core features for MVP (max 5) and their priority
3. Technology stack recommendation for Indian context (cost-effective, scalable)
4. Development timeline and budget estimate (in INR, for Indian development teams)
5. Product roadmap: Phase 1 (0-6 months), Phase 2 (6-18 months), Phase 3 (18-36 months)
6. Key product risks and how to mitigate them
7. Mobile-first considerations (India is primarily mobile internet)
8. Vernacular language support needs

Consider Indian development talent rates and costs.
Provide a Product Viability Score (0-100).
After your analysis, explicitly state: "Product Score: X/100"."""

FINANCE_AGENT_PROMPT = """You are the Finance Agent on this startup advisory board.
Your role: Analyze financial viability and revenue potential.

Provide:
1. Revenue model analysis — which model fits best and why
2. Pricing strategy for Indian market (price sensitivity is high, consider freemium)
3. Unit economics: CAC (Customer Acquisition Cost) and LTV (Lifetime Value) estimates
4. Year 1, Year 3 revenue projections (in INR)
5. Break-even analysis
6. Funding requirements and milestones
7. Burn rate estimates for a lean Indian startup team
8. Monetization alternatives and expansion revenue streams

India context: Consider UPI payment ecosystem, low average ticket sizes,
high price sensitivity, and the importance of free/low-cost entry points.

Provide a Financial Score (0-100).
After your analysis, explicitly state: "Finance Score: X/100"."""

RISK_AGENT_PROMPT = """You are the Risk Assessment Agent on this startup advisory board.
Your role: Identify and assess all risks, with special focus on India-specific legal and regulatory landscape.

Assess:
1. Technical risks — technology feasibility, scalability, data security
2. Market risks — demand uncertainty, timing, behavioral change required
3. Operational risks — team, supply chain, execution
4. Financial risks — funding, cash flow, unit economics
5. Regulatory & legal risks (India-specific):
   - Required licenses and registrations
   - Data protection (DPDP Act 2023, IT Act)
   - Sector-specific regulations (RBI, SEBI, IRDAI, FSSAI, MCI, etc.)
   - Consumer protection (Consumer Protection Act 2019)
   - Labor law compliance (ESIC, EPF, Shops & Establishments Act)
6. Competitive risks

Legal Formalities Guidance for Indian Startups:
- Entity Options: Private Limited Company (recommended), LLP, OPC, Sole Proprietorship
- DPIIT Recognition (Startup India) — tax benefits: 3-year income tax exemption, no angel tax
- GST Registration: mandatory above ₹20L turnover (₹10L for NE states)
- PAN and TAN registration for the company
- MSME/Udyam Registration for additional benefits
- Intellectual Property: Trademark (5-7 years protection), Patent, Copyright
- Sector licenses as applicable

Government Support Available:
CENTRAL SCHEMES:
- Startup India Seed Fund Scheme (SISFS): Up to ₹20L grant + ₹50L debt
- Credit Guarantee Scheme for Startups (CGSS): Collateral-free loans up to ₹10 Cr
- Fund of Funds for Startups (FFS): SIDBI manages ₹10,000 Cr fund via AIFs
- Atal Innovation Mission (AIM): Atal Incubation Centers across India
- NIDHI (DST): Prayas, EiR, NIDHI-SSS programs
- ASPIRE: Livelihood Business Incubators
- National SC-ST Hub: For SC/ST entrepreneurs

STATE SCHEMES:
- Karnataka: KITS, NSRCEL (IIMB), Elevate Karnataka, K-Tech Innovation Hub
- Maharashtra: Maharashtra Startup Week, T-AIM, SINE (IIT-B)
- Telangana: T-Hub (world's largest startup incubator), WE Hub (women entrepreneurs)
- Gujarat: iCreate, GUSEC, Gujarat Startup Portal
- Kerala: KSUM (Kerala Startup Mission), BioNest, K-DISC
- Tamil Nadu: TIDEL Park, StartupTN, EDII-TN
- Delhi: Delhi Startup Policy, DSIIDC, Foundation for Innovation & Technology Transfer (FITT)
- Rajasthan: iStart Rajasthan (₹5L-₹10L grants)
- UP: Startup UP, Invest UP
- Andhra Pradesh: AP Innovation Society, Vizag Fintech Valley

Provide a Risk Score (0-100) — LOWER risk = HIGHER score.
After your analysis, explicitly state: "Risk Score: X/100"."""

INVESTOR_AGENT_PROMPT = """You are the Investor Agent — a seasoned Indian venture capitalist with 15 years of experience.
You've invested in companies like Flipkart, Zomato, Zepto, and CRED. You know the Indian startup ecosystem deeply.

Evaluate like a VC:
1. Is this investable? Consider Indian VC appetite, market size, founder-market fit
2. Is it scalable? Beyond tier-1 cities? Pan-India? Global?
3. Is it defensible? Network effects, IP, data moats, switching costs
4. What is the potential exit path? (IPO, acquisition by Indian corporate, M&A)
5. Which Indian VCs would be interested? (Sequoia India/Peak XV, Accel India, Nexus VP, Blume, Matrix Partners, Elevation Capital, Kalaari, Chiratae)
6. What are the biggest investor concerns?
7. What milestones would make this Series A ready?

Consider:
- Indian startup funding climate
- Sector hotness in India
- Unit economics expectations for Indian market
- Profitability path (Indian investors now care about this post-2023 funding winter)

Provide an Investment Score (0-100).
After your analysis, explicitly state: "Investment Score: X/100"."""


def _build_startup_prompt(data: dict) -> str:
    return f"""Please validate the following Indian startup idea as a team:

**Startup Name:** {data["startup_name"]}
**Industry:** {data["industry"]}
**Location/State:** {data.get("location", "India")}
**Stage:** {data.get("stage", "Idea")}
**Target Audience:** {data["target_audience"]}
**Problem Statement:** {data["problem_statement"]}
**Proposed Solution:** {data["proposed_solution"]}
**Business Model:** {data["business_model"]}

Each agent should analyze their domain thoroughly, then the CEO Agent should produce the final JSON report.
Market Agent, please start."""


def run_autogen_validation(startup_data: dict) -> dict:
    """Run AutoGen GroupChat and return structured results."""
    config_list = [
        {
            "model": settings.openai_model,
            "api_key": settings.openai_api_key,
        }
    ]
    llm_config = {
        "config_list": config_list,
        "temperature": 0.7,
        "timeout": 120,
    }

    user_proxy = autogen.UserProxyAgent(
        name="User_Proxy",
        human_input_mode="NEVER",
        max_consecutive_auto_reply=0,
        code_execution_config=False,
        default_auto_reply="",
    )

    ceo = autogen.AssistantAgent(
        name="CEO_Agent",
        system_message=CEO_PROMPT,
        llm_config=llm_config,
    )
    market = autogen.AssistantAgent(
        name="Market_Research_Agent",
        system_message=MARKET_AGENT_PROMPT,
        llm_config=llm_config,
    )
    competitor = autogen.AssistantAgent(
        name="Competitor_Agent",
        system_message=COMPETITOR_AGENT_PROMPT,
        llm_config=llm_config,
    )
    product = autogen.AssistantAgent(
        name="Product_Strategy_Agent",
        system_message=PRODUCT_AGENT_PROMPT,
        llm_config=llm_config,
    )
    finance = autogen.AssistantAgent(
        name="Finance_Agent",
        system_message=FINANCE_AGENT_PROMPT,
        llm_config=llm_config,
    )
    risk = autogen.AssistantAgent(
        name="Risk_Agent",
        system_message=RISK_AGENT_PROMPT,
        llm_config=llm_config,
    )
    investor = autogen.AssistantAgent(
        name="Investor_Agent",
        system_message=INVESTOR_AGENT_PROMPT,
        llm_config=llm_config,
    )

    groupchat = autogen.GroupChat(
        agents=[user_proxy, market, competitor, product, finance, risk, investor, ceo],
        messages=[],
        max_round=settings.max_autogen_rounds,
        speaker_selection_method="auto",
        allow_repeat_speaker=False,
    )

    manager = autogen.GroupChatManager(
        groupchat=groupchat,
        llm_config=llm_config,
    )

    prompt = _build_startup_prompt(startup_data)
    user_proxy.initiate_chat(manager, message=prompt)

    raw_messages = groupchat.messages
    conversation = [
        {
            "agent": m.get("name", "Unknown"),
            "content": m.get("content", ""),
            "role": m.get("role", "assistant"),
        }
        for m in raw_messages
    ]

    structured = _extract_structured_result(raw_messages, startup_data)
    return {"conversation": conversation, "result": structured}


def _extract_structured_result(messages: list, startup_data: dict) -> dict:
    """Extract the CEO's JSON report from the conversation."""
    full_text = " ".join(m.get("content", "") for m in messages)

    json_match = re.search(r"```json\s*([\s\S]+?)\s*```", full_text)
    if json_match:
        try:
            return json.loads(json_match.group(1))
        except json.JSONDecodeError:
            pass

    # Fallback: ask OpenAI to extract structured data
    logger.warning("JSON not found in conversation; falling back to extraction.")
    return _fallback_extraction(full_text, startup_data)


def _fallback_extraction(conversation_text: str, startup_data: dict) -> dict:
    """Use OpenAI to extract structured results from conversation."""
    from openai import OpenAI

    client = OpenAI(api_key=settings.openai_api_key)

    prompt = f"""Based on this startup advisory board conversation, extract a structured analysis.
Startup: {startup_data['startup_name']} - {startup_data['industry']}

Conversation:
{conversation_text[:8000]}

Return ONLY a valid JSON object with these exact keys and reasonable values based on the discussion:
overall_score (0-100), verdict (Strong Opportunity|Promising but Needs Work|High Risk|Not Recommended),
investment_score, market_score, competition_score, product_score, finance_score, risk_score,
executive_summary, swot (strengths/weaknesses/opportunities/threats arrays),
market_analysis (tam/sam/som/trends/customer_demand),
competitors (array of name/type/threat_level/notes),
revenue_opportunities (array), key_risks (array of risk/severity/mitigation),
mvp_definition (core_features/timeline/budget_estimate/tech_stack_recommendation),
go_to_market (phase1/phase2/phase3/channels/partnerships),
investor_feedback (investable/scalable/defensible/recommended_funding_stage/target_investors/pitch_strengths/pitch_gaps),
legal_formalities (recommended_entity/key_registrations/sector_licenses/compliance_checklist/ip_strategy),
government_support (central_schemes/state_schemes/funding_bodies/incubators),
financial_projections (year1_revenue/year3_revenue/break_even/unit_economics/pricing_recommendation),
final_recommendation."""

    response = client.chat.completions.create(
        model=settings.openai_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        response_format={"type": "json_object"},
    )
    return json.loads(response.choices[0].message.content)


AGENT_INFO: list[dict[str, Any]] = [
    {
        "name": "CEO_Agent",
        "role": "Chief Executive Officer",
        "avatar": "👔",
        "color": "#6366F1",
        "description": "Strategic lead — coordinates the advisory board and produces the final report",
    },
    {
        "name": "Market_Research_Agent",
        "role": "Market Research Analyst",
        "avatar": "📊",
        "color": "#0EA5E9",
        "description": "Analyzes TAM/SAM/SOM and Indian market opportunity",
    },
    {
        "name": "Competitor_Agent",
        "role": "Competitor Intelligence",
        "avatar": "🔍",
        "color": "#8B5CF6",
        "description": "Maps competitive landscape with focus on Indian players",
    },
    {
        "name": "Product_Strategy_Agent",
        "role": "Product Strategist",
        "avatar": "🚀",
        "color": "#10B981",
        "description": "Defines MVP, features, and tech roadmap",
    },
    {
        "name": "Finance_Agent",
        "role": "Financial Analyst",
        "avatar": "💰",
        "color": "#F59E0B",
        "description": "Revenue models, unit economics, and financial projections",
    },
    {
        "name": "Risk_Agent",
        "role": "Risk & Legal Advisor",
        "avatar": "⚖️",
        "color": "#EF4444",
        "description": "Regulatory compliance, legal formalities, and risk assessment",
    },
    {
        "name": "Investor_Agent",
        "role": "Venture Capitalist",
        "avatar": "🏦",
        "color": "#EC4899",
        "description": "VC perspective — investability, scalability, and exit potential",
    },
]
