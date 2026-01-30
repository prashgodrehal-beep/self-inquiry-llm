import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  HelpCircle,
  ArrowRight,
  Layers,
  CheckCircle2,
  Cpu,
  UserCircle,
  Zap,
  Activity,
  Briefcase,
  Target,
  BookOpen,
  GitMerge,
  Box,
  Compass,
  Scale
} from 'lucide-react';

const USE_CASES = {
  CEO_AGENT: {
    id: 'ceo',
    title: 'CEO Focus Agent',
    description: 'Prioritize judgment calls over administrative repetition.',
    initialState: 'CEO has 4 hours of fragmented tasks today.',
    goalState: 'CEO focused on Board Review; administrative tasks delegated or batched.',
    constraints: ['Max 2 hours admin', 'Critical approvals handled', 'No context loss'],
    initialPlan: [
      { id: 1, action: "Categorize today's inbox", pre: { status: 'Sat', label: 'Inbox accessible' } },
      { id: 2, action: "Auto-approve expense reports", pre: { status: 'Unk', label: 'Policy limits known?' } },
      { id: 3, action: "Reschedule low-priority internal syncs", pre: { status: 'Unk', label: 'CEO priority weights defined?' } },
      { id: 4, action: "Summarize Board Prep materials", pre: { status: 'Sat', label: 'Documents available' } }
    ]
  },
  MARKETING_AGENT: {
    id: 'mktg',
    title: 'B2B Marketing Agent',
    description: 'Automated research and lead generation setup.',
    initialState: 'Zero active leads in CRM for Q1.',
    goalState: '100 qualified leads in pipeline; automated outreach sequence active.',
    constraints: ['GDPR compliant', 'Target ACV > $50k', 'ICP verified'],
    initialPlan: [
      { id: 1, action: "Identify target accounts via LinkedIn", pre: { status: 'Sat', label: 'API keys active' } },
      { id: 2, action: "Verify decision maker emails", pre: { status: 'Unk', label: 'Tool credits available?' } },
      { id: 3, action: "Personalize outreach copy", pre: { status: 'Unk', label: 'Recent prospect funding data found?' } },
      { id: 4, action: "Launch sequence", pre: { status: 'Sat', label: 'SMTP server ready' } }
    ]
  }
};

const TERMS = [
  {
    term: "Morphism (f: w₁ → w₂)",
    icon: <ArrowRight className="w-5 h-5 text-blue-500" />,
    definition: "A valid state transition. In planning, this represents an 'Action' that transforms resources and logical predicates while respecting constraints.",
    context: "The paper treats the planning space as a Category 'T' where actions are arrows between state objects."
  },
  {
    term: "Epistemic Uncertainty",
    icon: <HelpCircle className="w-5 h-5 text-amber-500" />,
    definition: "Uncertainty arising from missing information (partial observability) rather than randomness. Resolved via Self-Querying.",
    context: "Represented by the 'Unk' (Unknown) precondition label."
  },
  {
    term: "Pullback (P = w_f ×_c w*)",
    icon: <GitMerge className="w-5 h-5 text-indigo-500" />,
    definition: "A categorical construction used to certify compatibility. It verifies that the terminal state of a plan actually 'meets' the requirements of the goal state.",
    context: "Unlike similarity scores (LLM vibes), a pullback provides a formal certificate of correctness."
  },
  {
    term: "Bridging Hypothesis",
    icon: <Box className="w-5 h-5 text-emerald-500" />,
    definition: "A self-generated intermediate action intended to establish a missing precondition.",
    context: "e.g., If the agent doesn't know if a tool exists, it adds a 'Check Tool Shed' bridge step before trying to use the tool."
  },
  {
    term: "Sat / Viol / Unk",
    icon: <ShieldCheck className="w-5 h-5 text-slate-500" />,
    definition: "The three-valued logic for preconditions: Satisfied, Violated, or Unknown.",
    context: "Crucial for preventing hallucinations; LLMs usually skip 'Unk' and assume 'Sat', leading to failure."
  }
];

const App = () => {
  const [view, setView] = useState('planner'); // 'planner' or 'overview'
  const [activeTab, setActiveTab] = useState('CEO_AGENT');
  const [plan, setPlan] = useState(USE_CASES.CEO_AGENT.initialPlan);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStep, setVerificationStep] = useState(0);
  const [queries, setQueries] = useState([]);
  const [isResolved, setIsResolved] = useState(false);

  useEffect(() => {
    setPlan(USE_CASES[activeTab].initialPlan);
    setQueries([]);
    setIsResolved(false);
    setVerificationStep(0);
  }, [activeTab]);

  const runSQBCP = () => {
    setIsVerifying(true);
    setVerificationStep(1);
    setTimeout(() => {
      const unknowns = plan.filter(p => p.pre.status === 'Unk');
      const newQueries = unknowns.map(u => ({
        target: u.action,
        question: `SQ-BCP Alert: "${u.pre.label}" is missing. Proceed with Self-Query or Bridge?`
      }));
      setQueries(newQueries);
      setVerificationStep(2);
    }, 1500);
  };

  const resolvePlan = (type) => {
    setVerificationStep(3);
    const resolvedPlan = plan.map(p => {
      if (p.pre.status === 'Unk') {
        return {
          ...p,
          pre: { status: 'Sat', label: type === 'query' ? `${p.pre.label} (Verified via User)` : `${p.pre.label} (Resolved via Bridge Action)` }
        };
      }
      return p;
    });
    setTimeout(() => {
      setPlan(resolvedPlan);
      setIsResolved(true);
      setIsVerifying(false);
      setVerificationStep(4);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      {/* Navigation Switcher */}
      <div className="max-w-6xl mx-auto flex justify-center mb-8">
        <div className="bg-white p-1 rounded-2xl shadow-sm border border-slate-200 inline-flex">
          <button
            onClick={() => setView('planner')}
            className={`px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${view === 'planner' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Zap className="w-4 h-4" /> Interactive Planner
          </button>
          <button
            onClick={() => setView('overview')}
            className={`px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${view === 'overview' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <BookOpen className="w-4 h-4" /> Methodology Overview
          </button>
        </div>
      </div>

      {view === 'planner' ? (
        <>
          {/* Header */}
          <div className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3 text-slate-800">
                <ShieldCheck className="text-indigo-600 w-8 h-8" />
                SQ-BCP Agent Simulation
              </h1>
              <p className="text-slate-500 mt-1 italic tracking-wide">Resolving Partial Observability in AI Planning</p>
            </div>
            <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              {Object.keys(USE_CASES).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  {USE_CASES[tab].title}
                </button>
              ))}
            </div>
          </div>

          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Context */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-indigo-500" />
                  Task Specification
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">W₀: Initial State</label>
                    <div className="mt-1 p-3 bg-slate-50 rounded-xl text-sm text-slate-700 border border-slate-100 leading-relaxed">
                      {USE_CASES[activeTab].initialState}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">W*: Goal Specification</label>
                    <div className="mt-1 p-3 bg-indigo-50 rounded-xl text-sm text-indigo-900 border border-indigo-100 leading-relaxed">
                      {USE_CASES[activeTab].goalState}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 p-6 rounded-2xl text-white shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                  <Scale className="w-24 h-24" />
                </div>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-400" />
                  Verification Logic
                </h2>
                <div className="space-y-3 relative z-10">
                  <div className={`p-3 rounded-lg flex items-center gap-3 transition-all ${verificationStep >= 1 ? 'bg-indigo-500/20' : 'opacity-40'}`}>
                    <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] font-bold">01</div>
                    <span className="text-sm">Scan Preconditions</span>
                  </div>
                  <div className={`p-3 rounded-lg flex items-center gap-3 transition-all ${verificationStep >= 2 ? 'bg-indigo-500/20' : 'opacity-40'}`}>
                    <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] font-bold">02</div>
                    <span className="text-sm">Self-Query / Bridge</span>
                  </div>
                  <div className={`p-3 rounded-lg flex items-center gap-3 transition-all ${verificationStep >= 4 ? 'bg-emerald-500/20' : 'opacity-40'}`}>
                    <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] font-bold">03</div>
                    <span className="text-sm">Pullback Gate (Final)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle/Right: Plan View */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 min-h-[500px]">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Hypothesis Chain</h2>
                    <p className="text-xs text-slate-400 mt-1 uppercase tracking-tighter">Bidirectional search meeting point</p>
                  </div>
                  {!isVerifying && !isResolved && (
                    <button
                      onClick={runSQBCP}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-100 hover:scale-[1.02] active:scale-95"
                    >
                      <Zap className="w-4 h-4 fill-white" />
                      Run SQ-BCP
                    </button>
                  )}
                  {isResolved && (
                    <div className="px-5 py-3 bg-emerald-100 text-emerald-700 rounded-2xl text-xs font-black flex items-center gap-2 border border-emerald-200 animate-pulse">
                      <ShieldCheck className="w-4 h-4" />
                      CERTIFIED COMPATIBLE
                    </div>
                  )}
                </div>

                <div className="relative space-y-6">
                  {plan.map((step, idx) => (
                    <div key={step.id} className="relative group">
                      <div className={`flex items-start gap-5 p-5 rounded-2xl border transition-all duration-300 ${step.pre.status === 'Sat' ? 'border-indigo-100 bg-indigo-50/40 shadow-sm' :
                          step.pre.status === 'Unk' ? 'border-amber-200 bg-amber-50/40 border-dashed' :
                            'border-slate-200 bg-white'
                        }`}>
                        <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${step.pre.status === 'Sat' ? 'bg-white text-emerald-500 shadow-sm' : 'bg-amber-100 text-amber-600'
                          }`}>
                          {step.pre.status === 'Sat' ? <CheckCircle2 className="w-6 h-6" /> : <HelpCircle className="w-6 h-6" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-lg font-bold ${step.pre.status === 'Sat' ? 'text-indigo-950' : 'text-slate-800'}`}>
                              {step.action}
                            </h4>
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded-md font-black uppercase tracking-widest ${step.pre.status === 'Sat' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                              }`}>
                              {step.pre.status}
                            </span>
                            <p className="text-xs text-slate-500 font-medium">Pre: {step.pre.label}</p>
                          </div>
                        </div>
                      </div>
                      {idx < plan.length - 1 && (
                        <div className="h-6 flex justify-center items-center">
                          <div className="w-[2px] h-full bg-slate-100" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {isVerifying && verificationStep === 2 && (
                  <div className="mt-10 animate-in zoom-in-95 duration-500">
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-3xl p-8 shadow-xl shadow-amber-100">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-amber-500 rounded-lg text-white">
                          <HelpCircle className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-xl font-black text-amber-900 leading-none">Epistemic Gap Detected</h3>
                          <p className="text-sm text-amber-700/70 font-medium mt-1 uppercase tracking-tight">System must resolve before morphism application</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        {queries.map((q, i) => (
                          <div key={i} className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl border border-amber-200/50 shadow-sm flex items-center gap-4">
                            <Activity className="w-5 h-5 text-amber-400 shrink-0" />
                            <p className="text-sm font-semibold text-slate-800 italic">"{q.question}"</p>
                          </div>
                        ))}
                        <div className="flex flex-col md:flex-row gap-4 mt-6">
                          <button
                            onClick={() => resolvePlan('query')}
                            className="flex-1 bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 py-4 rounded-2xl font-black text-sm shadow-sm transition-all flex items-center justify-center gap-2"
                          >
                            <UserCircle className="w-5 h-5" />
                            Targeted Self-Query
                          </button>
                          <button
                            onClick={() => resolvePlan('bridge')}
                            className="flex-1 bg-slate-900 hover:bg-black text-white py-4 rounded-2xl font-black text-sm shadow-xl transition-all flex items-center justify-center gap-2"
                          >
                            <ArrowRight className="w-5 h-5" />
                            Autonomous Bridging
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Methodology Overview View */
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
          <section>
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-indigo-100 rounded-2xl text-indigo-600">
                <BookOpen className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-800">Methodology Overview</h2>
                <p className="text-slate-500 font-medium">Teaching LLMs to Ask: Self-Querying Category-Theoretic Planning</p>
              </div>
            </div>

            <div className="prose prose-slate max-w-none">
              <p className="text-lg text-slate-600 leading-relaxed">
                The core premise of <strong>SQ-BCP</strong> is that planning failures in Large Language Models (LLMs) often stem from <em>Partial Observability</em>. When a model doesn't know a fact, it tends to hallucinate it to keep the plan flowing. SQ-BCP replaces this "hallucination-by-default" with a formal structure that explicitly tracks uncertainty and verifies feasibility before execution.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-500" /> Key Terminologies
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {TERMS.map((item, idx) => (
                <div key={idx} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-indigo-300 transition-colors group">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-indigo-50 transition-colors">
                      {item.icon}
                    </div>
                    <h4 className="font-black text-slate-800 uppercase tracking-tight">{item.term}</h4>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {item.definition}
                  </p>
                  <div className="pt-4 border-t border-slate-50">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Paper Context</label>
                    <p className="text-xs text-slate-500 italic">"{item.context}"</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute bottom-0 right-0 p-8 opacity-10 pointer-events-none">
              <ShieldCheck className="w-64 h-64" />
            </div>
            <div className="relative z-10 max-w-2xl">
              <h3 className="text-2xl font-black mb-4">The Verification Pareto Frontier</h3>
              <p className="text-indigo-100 leading-relaxed mb-8">
                SQ-BCP trades a small drop in fluency (ROUGE/BLEU scores) for a massive reduction in <strong>Resource Violations</strong>. By using a Pullback-based verifier, the agent moves from "looking correct" to "provably feasible."
              </p>
              <div className="grid grid-cols-2 gap-8 border-t border-indigo-500 pt-8">
                <div>
                  <div className="text-3xl font-black">77%</div>
                  <div className="text-xs font-bold uppercase tracking-widest text-indigo-200 mt-1 text-balance">Violation Reduction in Procedural Tasks</div>
                </div>
                <div>
                  <div className="text-3xl font-black">Linear</div>
                  <div className="text-xs font-bold uppercase tracking-widest text-indigo-200 mt-1 text-balance">Complexity Growth with Hidden Facts</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      <footer className="max-w-6xl mx-auto mt-12 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400">
        <p className="text-xs font-mono font-bold tracking-tighter uppercase">Reference Paper: arXiv:2601.20014v1 • Qu et al. 2026</p>
        <div className="flex gap-6">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" /> Categorical Cert
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <div className="w-2 h-2 rounded-full bg-amber-400" /> Epistemic Logic
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
