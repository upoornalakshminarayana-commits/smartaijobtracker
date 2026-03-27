import React, { useState } from 'react';
import { Brain, Map, TrendingUp, Search, Cpu, Users, Zap, Target, Activity, ChevronRight, Loader2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const API_BASE = 'http://localhost:8000';

// ─── Shared Components ──────────────────────────────────────────────────────

const ResultCard: React.FC<{ content: string }> = ({ content }) => (
  <div className="mt-4 bg-slate-800/60 border border-slate-700 rounded-xl p-5 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed font-mono">
    {content}
  </div>
);

const LoadingSpinner = () => (
  <div className="flex items-center gap-2 text-indigo-400 mt-4">
    <Loader2 className="w-5 h-5 animate-spin" />
    <span className="text-sm">AI is processing...</span>
  </div>
);

const SectionCard: React.FC<{ icon: React.ReactNode; title: string; description: string; children: React.ReactNode; gradient: string }> = ({
  icon, title, description, children, gradient
}) => (
  <div className={`bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl`}>
    <div className={`${gradient} p-5`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white">{icon}</div>
        <div>
          <h2 className="text-white font-bold text-lg">{title}</h2>
          <p className="text-white/70 text-xs">{description}</p>
        </div>
      </div>
    </div>
    <div className="p-5">{children}</div>
  </div>
);

// ─── Feature 1: Career Copilot ───────────────────────────────────────────────

const CareerCopilot: React.FC<{ userId: string }> = ({ userId }) => {
  const [resume, setResume] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'strategy' | 'rejection'>('strategy');

  const run = async () => {
    setLoading(true); setResult('');
    try {
      const endpoint = mode === 'strategy' ? '/api/copilot/weekly-strategy' : '/api/copilot/rejection-analysis';
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, resume_text: resume }),
      });
      const data = await res.json();
      setResult(data.strategy || data.analysis || 'No insights generated.');
    } catch (e) { setResult('Error connecting to AI service.'); }
    setLoading(false);
  };

  return (
    <SectionCard icon={<Brain className="w-5 h-5" />} title="AI Career Copilot" description="Your persistent AI career strategist" gradient="bg-gradient-to-r from-violet-600 to-indigo-600">
      <div className="flex gap-2 mb-4">
        {(['strategy', 'rejection'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${mode === m ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
            {m === 'strategy' ? '📅 Weekly Strategy' : '🚩 Rejection Analysis'}
          </button>
        ))}
      </div>
      <textarea value={resume} onChange={e => setResume(e.target.value)} placeholder="Paste your resume (optional — enhances insights)..." className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-500 h-24 resize-none" />
      <button onClick={run} disabled={loading} className="mt-3 w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Analyzing...</> : <><Brain className="w-4 h-4" />Generate {mode === 'strategy' ? 'Strategy' : 'Analysis'}</>}
      </button>
      {result && <ResultCard content={result} />}
    </SectionCard>
  );
};

// ─── Feature 2: Interview Simulator ─────────────────────────────────────────

const InterviewSimulator: React.FC = () => {
  const [role, setRole] = useState('');
  const [skills, setSkills] = useState('');
  const [phase, setPhase] = useState<'setup' | 'interview' | 'report'>('setup');
  const [currentQ, setCurrentQ] = useState('');
  const [answer, setAnswer] = useState('');
  const [qNumber, setQNumber] = useState(1);
  const [transcript, setTranscript] = useState<{question: string; answer: string}[]>([]);
  const [feedback, setFeedback] = useState('');
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);

  const startSession = async () => {
    setLoading(true);
    const res = await fetch(`${API_BASE}/api/interview/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, skills: skills.split(',').map(s => s.trim()) }),
    });
    const data = await res.json();
    setCurrentQ(data.question);
    setPhase('interview');
    setLoading(false);
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    const newTranscript = [...transcript, { question: currentQ, answer }];
    setTranscript(newTranscript);
    
    if (qNumber >= 5) {
      const res = await fetch(`${API_BASE}/api/interview/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, transcript: newTranscript }),
      });
      const data = await res.json();
      setReport(data.report);
      setPhase('report');
    } else {
      const res = await fetch(`${API_BASE}/api/interview/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, question: currentQ, answer, question_number: qNumber }),
      });
      const data = await res.json();
      setCurrentQ(data.response);
      setQNumber(qNumber + 1);
      setFeedback('');
    }
    setAnswer('');
    setLoading(false);
  };

  return (
    <SectionCard icon={<Target className="w-5 h-5" />} title="AI Interview Simulator" description="Live conversational interview with AI evaluation" gradient="bg-gradient-to-r from-rose-600 to-pink-600">
      {phase === 'setup' && (
        <div className="space-y-3">
          <input value={role} onChange={e => setRole(e.target.value)} placeholder="Target Role (e.g. Full Stack Engineer)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500" />
          <input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Skills to evaluate (e.g. React, Python, System Design)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500" />
          <button onClick={startSession} disabled={!role || loading} className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all">
            {loading ? 'Starting...' : '▶ Start Interview Session'}
          </button>
        </div>
      )}
      {phase === 'interview' && (
        <div className="space-y-4">
          <div className="bg-slate-800 border border-rose-500/30 rounded-xl p-4">
            <div className="text-xs text-rose-400 font-semibold mb-2">Question {qNumber} of 5</div>
            <div className="text-white text-sm whitespace-pre-wrap">{currentQ}</div>
          </div>
          <textarea value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Type your answer here..." className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 h-28 resize-none" />
          <button onClick={submitAnswer} disabled={!answer || loading} className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all">
            {loading ? 'Evaluating...' : qNumber >= 5 ? '📊 Generate Final Report' : '→ Submit & Next Question'}
          </button>
        </div>
      )}
      {phase === 'report' && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-bold">📊 Final Evaluation Report</h3>
            <button onClick={() => { setPhase('setup'); setTranscript([]); setQNumber(1); }} className="text-xs text-rose-400 hover:text-rose-300">Start New Session</button>
          </div>
          <ResultCard content={report} />
        </div>
      )}
    </SectionCard>
  );
};

// ─── Feature 3: Career GPS ────────────────────────────────────────────────────

const CareerGPS: React.FC = () => {
  const [targetRole, setTargetRole] = useState('');
  const [currentSkills, setCurrentSkills] = useState('');
  const [roadmap, setRoadmap] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true); setRoadmap('');
    const res = await fetch(`${API_BASE}/api/intelligence/career-gps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target_role: targetRole, current_skills: currentSkills }),
    });
    const data = await res.json();
    setRoadmap(data.roadmap || 'No roadmap generated.');
    setLoading(false);
  };

  return (
    <SectionCard icon={<Map className="w-5 h-5" />} title="Career GPS Navigation" description="Step-by-step roadmap to your target role" gradient="bg-gradient-to-r from-emerald-600 to-teal-600">
      <div className="space-y-3">
        <input value={targetRole} onChange={e => setTargetRole(e.target.value)} placeholder="Target Role (e.g. Machine Learning Engineer)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500" />
        <input value={currentSkills} onChange={e => setCurrentSkills(e.target.value)} placeholder="Your current skills (e.g. Python, Basic ML)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500" />
        <button onClick={generate} disabled={!targetRole || loading} className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all">
          {loading ? 'Generating Roadmap...' : '🗺️ Generate Career Roadmap'}
        </button>
      </div>
      {roadmap && <ResultCard content={roadmap} />}
    </SectionCard>
  );
};

// ─── Feature 5 & 6: Market Intelligence ──────────────────────────────────────

const MarketIntelligence: React.FC = () => {
  const [marketReport, setMarketReport] = useState('');
  const [opportunities, setOpportunities] = useState('');
  const [skills, setSkills] = useState('');
  const [loading, setLoading] = useState<'market' | 'opp' | null>(null);

  const getMarket = async () => {
    setLoading('market');
    const res = await fetch(`${API_BASE}/api/intelligence/market-trends`);
    const data = await res.json();
    setMarketReport(data.market_report || 'No data.');
    setLoading(null);
  };

  const getOpportunities = async () => {
    setLoading('opp');
    const res = await fetch(`${API_BASE}/api/intelligence/hidden-opportunities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_skills: skills }),
    });
    const data = await res.json();
    setOpportunities(data.opportunities || 'No opportunities found.');
    setLoading(null);
  };

  return (
    <SectionCard icon={<TrendingUp className="w-5 h-5" />} title="Job Market Early Warning" description="AI-powered market intelligence and hidden opportunities" gradient="bg-gradient-to-r from-amber-600 to-orange-600">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-white font-semibold text-sm mb-2">📈 Market Trends Report</h3>
          <button onClick={getMarket} disabled={loading === 'market'} className="w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm transition-all">
            {loading === 'market' ? 'Analyzing...' : '🔍 Fetch Live Market Intel'}
          </button>
          {marketReport && <ResultCard content={marketReport} />}
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm mb-2">🕵️ Hidden Opportunities</h3>
          <input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Your skills (e.g. React, Node, AWS)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500 mb-2" />
          <button onClick={getOpportunities} disabled={!skills || loading === 'opp'} className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm transition-all">
            {loading === 'opp' ? 'Scanning...' : '🚀 Find Hidden Opportunities'}
          </button>
          {opportunities && <ResultCard content={opportunities} />}
        </div>
      </div>
    </SectionCard>
  );
};

// ─── Feature 7: Resume Personalizer ──────────────────────────────────────────

const ResumePersonalizer: React.FC = () => {
  const [resume, setResume] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const personalize = async () => {
    setLoading(true); setResult('');
    const res = await fetch(`${API_BASE}/api/intelligence/personalize-resume`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume_text: resume, job_description: jobDesc }),
    });
    const data = await res.json();
    setResult(data.personalized_resume || 'Error.');
    setLoading(false);
  };

  return (
    <SectionCard icon={<Zap className="w-5 h-5" />} title="AI Resume Personalizer" description="Auto-optimize your resume for any job with ATS intelligence" gradient="bg-gradient-to-r from-cyan-600 to-blue-600">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <textarea value={resume} onChange={e => setResume(e.target.value)} placeholder="Paste your resume..." className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-500 h-32 resize-none" />
        <textarea value={jobDesc} onChange={e => setJobDesc(e.target.value)} placeholder="Paste job description to target..." className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-500 h-32 resize-none" />
      </div>
      <button onClick={personalize} disabled={!resume || !jobDesc || loading} className="mt-3 w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all">
        {loading ? 'Optimizing Resume...' : '⚡ Auto-Personalize Resume'}
      </button>
      {result && <ResultCard content={result} />}
    </SectionCard>
  );
};

// ─── Feature 8: Career Simulation Engine ──────────────────────────────────────

const CareerSimulation: React.FC = () => {
  const [skills, setSkills] = useState('');
  const [scenario, setScenario] = useState('');
  const [targetRoles, setTargetRoles] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const simulate = async () => {
    setLoading(true); setResult('');
    const res = await fetch(`${API_BASE}/api/intelligence/simulate-career`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume_skills: skills, scenario, target_roles: targetRoles }),
    });
    const data = await res.json();
    setResult(data.simulation || 'No simulation result.');
    setLoading(false);
  };

  return (
    <SectionCard icon={<Cpu className="w-5 h-5" />} title="Career Simulation Engine" description="What-if scenario simulator — see how decisions impact your career" gradient="bg-gradient-to-r from-purple-600 to-violet-600">
      <div className="space-y-3">
        <input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Current skills (e.g. Python, Flask, SQL)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500" />
        <input value={scenario} onChange={e => setScenario(e.target.value)} placeholder="What-if scenario (e.g. I learn AWS and Kubernetes in 3 months)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500" />
        <input value={targetRoles} onChange={e => setTargetRoles(e.target.value)} placeholder="Target roles (e.g. Backend Engineer, DevOps Engineer)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500" />
        <button onClick={simulate} disabled={!skills || !scenario || loading} className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all">
          {loading ? 'Running Simulation...' : '🔮 Run Career Simulation'}
        </button>
      </div>
      {result && <ResultCard content={result} />}
    </SectionCard>
  );
};

// ─── Feature 9 & 10: Networking + Digital Twin ────────────────────────────────

const NetworkingAndTwin: React.FC = () => {
  const [companies, setCompanies] = useState('');
  const [networkResult, setNetworkResult] = useState('');
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    setLoading(true); setNetworkResult('');
    const companiesArr = companies.split(',').map(c => c.trim()).filter(Boolean);
    const res = await fetch(`${API_BASE}/api/intelligence/networking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ connections: [], target_companies: companiesArr }),
    });
    const data = await res.json();
    setNetworkResult(data.networking_strategy || 'No strategy generated.');
    setLoading(false);
  };

  return (
    <SectionCard icon={<Users className="w-5 h-5" />} title="Networking & Career Digital Twin" description="AI-powered networking intelligence and career profile simulation" gradient="bg-gradient-to-r from-fuchsia-600 to-pink-600">
      <div className="space-y-3">
        <input value={companies} onChange={e => setCompanies(e.target.value)} placeholder="Target companies (e.g. Google, OpenAI, Stripe)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500" />
        <button onClick={analyze} disabled={!companies || loading} className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all">
          {loading ? 'Analyzing Network...' : '🕸️ Generate Networking Intelligence'}
        </button>
      </div>
      {networkResult && <ResultCard content={networkResult} />}
    </SectionCard>
  );
};

// ─── Main Career OS Page ──────────────────────────────────────────────────────

const CareerOSPage: React.FC = () => {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid || 'demo-user';

  const features = [
    { id: 'copilot', label: '🧠 Copilot', icon: Brain },
    { id: 'interview', label: '🎤 Interview Sim', icon: Target },
    { id: 'gps', label: '🗺️ Career GPS', icon: Map },
    { id: 'market', label: '📈 Market Intel', icon: TrendingUp },
    { id: 'personalizer', label: '⚡ Resume AI', icon: Zap },
    { id: 'simulation', label: '🔮 Simulator', icon: Cpu },
    { id: 'network', label: '🕸️ Networking', icon: Users },
  ];

  const [activeFeature, setActiveFeature] = useState('copilot');

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 px-6 py-5">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">AI Career Operating System</h1>
              <p className="text-indigo-300 text-sm">10 breakthrough AI features powering your career intelligence</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* Feature Nav Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 bg-slate-900 border border-slate-800 rounded-2xl p-2">
          {features.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFeature(f.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeFeature === f.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Feature Content */}
        <div className="space-y-6">
          {activeFeature === 'copilot' && <CareerCopilot userId={userId} />}
          {activeFeature === 'interview' && <InterviewSimulator />}
          {activeFeature === 'gps' && <CareerGPS />}
          {activeFeature === 'market' && <MarketIntelligence />}
          {activeFeature === 'personalizer' && <ResumePersonalizer />}
          {activeFeature === 'simulation' && <CareerSimulation />}
          {activeFeature === 'network' && <NetworkingAndTwin />}
        </div>

        {/* Footer Status */}
        <div className="mt-8 text-center text-slate-600 text-xs">
          Powered by DeepSeek-R1 via Ollama • Local AI • Private & Secure
        </div>
      </div>
    </div>
  );
};

export default CareerOSPage;
