import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import {
  Zap, ChevronRight, ChevronLeft, AlertCircle, Rocket,
  Building2, Users, Lightbulb, GitBranch, DollarSign, MapPin, Layers,
} from "lucide-react";
import { submitValidation } from "@/services/api";
import type { StartupInput } from "@/types";

const BASE = "/startup";

const INDUSTRIES = [
  "EdTech", "FinTech", "HealthTech", "AgriTech", "CleanTech", "SaaS",
  "E-Commerce", "FoodTech", "LogisticsTech", "PropTech", "LegalTech",
  "HRTech", "Gaming", "AI/ML", "Cybersecurity", "D2C", "Other",
];

const BUSINESS_MODELS = [
  "SaaS", "Marketplace", "D2C", "B2B", "B2C", "B2B2C",
  "Subscription", "Freemium", "Commission/Fees", "Advertising", "Hardware + Software",
];

const STAGES = ["Idea", "Prototype", "MVP", "Early Revenue", "Growth Stage"];

const LOCATIONS = [
  "Pan India", "Bengaluru", "Mumbai", "Delhi-NCR", "Hyderabad", "Pune",
  "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Kochi", "Other",
];

const EXAMPLE = {
  startup_name: "FarmBridge",
  industry: "AgriTech",
  target_audience: "Small and marginal farmers (landholding < 5 acres) in tier-2/3 cities of Maharashtra, Punjab, and Andhra Pradesh",
  problem_statement: "70% of Indian farmers lack access to quality inputs, fair pricing, and market linkages. They rely on intermediaries who take 40-60% margin, leaving farmers in debt cycles.",
  proposed_solution: "A mobile-first platform connecting farmers directly to buyers, government schemes, and verified agri-input suppliers. Features include: real-time mandi prices, crop advisory via AI, government scheme navigator, and group buying for inputs.",
  business_model: "Marketplace with 3-5% transaction fee + SaaS subscription for input suppliers + premium advisory for progressive farmers",
  location: "Pan India",
  stage: "MVP",
};

const STEPS = [
  { id: 1, title: "Basic Info", icon: Building2 },
  { id: 2, title: "Problem & Solution", icon: Lightbulb },
  { id: 3, title: "Business Details", icon: DollarSign },
];

export function Validate() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<StartupInput>({
    startup_name: "",
    industry: "",
    target_audience: "",
    problem_statement: "",
    proposed_solution: "",
    business_model: "",
    location: "Pan India",
    stage: "Idea",
  });

  const mutation = useMutation({
    mutationFn: submitValidation,
    onSuccess: (data) => {
      navigate(`${BASE}/result/${data.id}`);
    },
  });

  const update = (key: keyof StartupInput, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const fillExample = () => setForm(EXAMPLE);

  const canNext1 = form.startup_name && form.industry;
  const canNext2 = form.target_audience.length >= 10 && form.problem_statement.length >= 20 && form.proposed_solution.length >= 20;
  const canSubmit = form.business_model && form.location && form.stage;

  const handleSubmit = () => {
    mutation.mutate(form);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white mb-1">Validate Your Startup Idea</h1>
        <p className="text-slate-400 text-sm">
          Submit your idea to a board of 7 AI experts for a comprehensive India-focused analysis.
        </p>
      </motion.div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2 flex-1">
            <div
              className={`flex items-center gap-2 text-xs font-medium transition-all duration-300 ${
                step >= s.id ? "text-brand-400" : "text-slate-600"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-300 ${
                  step > s.id
                    ? "bg-brand-500 text-white"
                    : step === s.id
                    ? "bg-brand-500/20 text-brand-400 border border-brand-500/40"
                    : "bg-glass text-slate-600 border border-glass-border"
                }`}
              >
                {step > s.id ? <span>✓</span> : <s.icon size={13} />}
              </div>
              <span className="hidden sm:block">{s.title}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-px mx-2 transition-colors duration-300 ${step > s.id ? "bg-brand-500/60" : "bg-glass-border"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Try Example Button */}
      <div className="flex justify-end">
        <button onClick={fillExample} className="btn-ghost text-xs border border-glass-border">
          <Rocket size={12} /> Fill Example (FarmBridge)
        </button>
      </div>

      {/* Form Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className="glass-card p-6 space-y-5"
        >
          {/* Step 1 */}
          {step === 1 && (
            <>
              <StepHeader icon="🏢" title="Basic Information" subtitle="Tell us about your startup" />
              <div>
                <label className="label">Startup Name *</label>
                <input
                  className="input-field"
                  placeholder="e.g., FarmBridge, HealthMate, EduSpark"
                  value={form.startup_name}
                  onChange={(e) => update("startup_name", e.target.value)}
                />
              </div>
              <div>
                <label className="label">Industry / Sector *</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {INDUSTRIES.map((ind) => (
                    <button
                      key={ind}
                      type="button"
                      onClick={() => update("industry", ind)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 border ${
                        form.industry === ind
                          ? "bg-brand-500/20 border-brand-500/60 text-brand-400"
                          : "bg-glass border-glass-border text-slate-400 hover:border-brand-500/30 hover:text-slate-200"
                      }`}
                    >
                      {ind}
                    </button>
                  ))}
                </div>
                {form.industry === "Other" && (
                  <input
                    className="input-field mt-2"
                    placeholder="Enter your industry"
                    onChange={(e) => update("industry", e.target.value === "Other" ? "" : e.target.value)}
                  />
                )}
              </div>
            </>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <>
              <StepHeader icon="💡" title="Problem & Solution" subtitle="Describe the problem you're solving" />
              <div>
                <label className="label">Target Audience *</label>
                <textarea
                  className="textarea-field"
                  placeholder="Who are your target customers? Be specific — demographics, geography, pain level..."
                  value={form.target_audience}
                  onChange={(e) => update("target_audience", e.target.value)}
                />
                <p className="text-[10px] text-slate-600 mt-1">{form.target_audience.length} / 500 chars</p>
              </div>
              <div>
                <label className="label">Problem Statement *</label>
                <textarea
                  className="textarea-field"
                  placeholder="What specific problem are you solving? How painful is it? How many people face it in India?"
                  value={form.problem_statement}
                  onChange={(e) => update("problem_statement", e.target.value)}
                />
              </div>
              <div>
                <label className="label">Proposed Solution *</label>
                <textarea
                  className="textarea-field"
                  placeholder="How does your product/service solve the problem? What's the core value proposition?"
                  value={form.proposed_solution}
                  onChange={(e) => update("proposed_solution", e.target.value)}
                />
              </div>
            </>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <>
              <StepHeader icon="💼" title="Business Details" subtitle="How will you make money?" />
              <div>
                <label className="label">Business Model *</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
                  {BUSINESS_MODELS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => update("business_model", m)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 border ${
                        form.business_model === m
                          ? "bg-brand-500/20 border-brand-500/60 text-brand-400"
                          : "bg-glass border-glass-border text-slate-400 hover:border-brand-500/30 hover:text-slate-200"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <input
                  className="input-field mt-1"
                  placeholder="Or describe your custom business model..."
                  value={form.business_model}
                  onChange={(e) => update("business_model", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Location / Region</label>
                  <select
                    className="input-field appearance-none cursor-pointer"
                    value={form.location}
                    onChange={(e) => update("location", e.target.value)}
                  >
                    {LOCATIONS.map((l) => (
                      <option key={l} value={l} className="bg-surface-card">{l}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Current Stage</label>
                  <select
                    className="input-field appearance-none cursor-pointer"
                    value={form.stage}
                    onChange={(e) => update("stage", e.target.value)}
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s} className="bg-surface-card">{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {mutation.isError && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  <AlertCircle size={16} />
                  <span>Submission failed. Please check your API key and try again.</span>
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Nav Buttons */}
      <div className="flex items-center justify-between">
        {step > 1 ? (
          <button onClick={() => setStep((s) => s - 1)} className="btn-ghost">
            <ChevronLeft size={16} /> Back
          </button>
        ) : (
          <div />
        )}
        {step < 3 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={step === 1 ? !canNext1 : !canNext2}
            className="btn-primary"
          >
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || mutation.isPending}
            className="btn-primary px-8"
          >
            {mutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting...
              </span>
            ) : (
              <>
                <Zap size={16} /> Analyze My Startup
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function StepHeader({
  icon,
  title,
  subtitle,
}: {
  icon: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3 pb-2 border-b border-glass-border">
      <span className="text-2xl">{icon}</span>
      <div>
        <h2 className="text-base font-bold text-white">{title}</h2>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}
