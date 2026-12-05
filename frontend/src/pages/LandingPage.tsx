import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { 
  FileText, Compass, Sparkles, Layers, Cpu, ArrowRight, 
  CheckCircle2, Target, BarChart2, ShieldCheck, Zap
} from 'lucide-react';
import { ScoreBadge } from '../components/ScoreBadge';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-32 overflow-hidden border-b border-brand-border dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Heading and CTAs */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-brand-lightblue dark:bg-dark-card border border-brand-border dark:border-dark-border text-brand-primary dark:text-dark-accentBlue">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Deterministic Career Intelligence & Skill Architecture</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-brand-primary dark:text-dark-text leading-[1.15]">
                Your Skills. Your Future. <br />
                <span className="text-brand-secondary dark:text-dark-accentBlue">Your Direction.</span>
              </h1>

              <p className="text-sm sm:text-base text-brand-textMuted dark:text-dark-textMuted max-w-xl leading-relaxed">
                Discover career paths that match your skills, understand what you're missing and build a clear plan for what comes next.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/resume-analyzer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary dark:hover:bg-brand-primary shadow-subtle transition"
                >
                  <FileText className="w-4 h-4" />
                  Analyze My Resume
                </Link>
                <Link
                  to="/careers"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium text-brand-text dark:text-dark-text bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border hover:bg-brand-lightblue dark:hover:bg-dark-bg transition"
                >
                  <Compass className="w-4 h-4" />
                  Explore Careers
                </Link>
              </div>

              <div className="flex items-center gap-6 pt-4 text-xs text-brand-textMuted dark:text-dark-textMuted">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>No Fluff or Fake Scores</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Transparent 3-Tier Gap Analysis</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>What-If Scenario Modeling</span>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Product UI Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border rounded-xl shadow-card p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-brand-border dark:border-dark-border">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-brand-primary text-white flex items-center justify-center text-xs font-semibold">
                      AL
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-brand-text dark:text-dark-text">Alex Lin</div>
                      <div className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">Software & Data Focus</div>
                    </div>
                  </div>
                  <ScoreBadge score={84} showLabel size="sm" />
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                    Verified Skill Set (6)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Python', 'SQL', 'FastAPI', 'Pandas', 'PostgreSQL', 'Git'].map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded text-[11px] bg-brand-lightblue dark:bg-dark-bg text-brand-text dark:text-dark-text border border-brand-border dark:border-dark-border">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-brand-border dark:border-dark-border">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="font-semibold text-brand-text dark:text-dark-text">Target Match: Data Scientist</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">84% Matched</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-dark-bg rounded-full h-2">
                    <div className="bg-brand-primary dark:bg-dark-accentBlue h-2 rounded-full w-[84%]"></div>
                  </div>
                </div>

                <div className="p-2.5 rounded bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border text-[11px] space-y-1">
                  <div className="font-medium text-brand-text dark:text-dark-text flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-brand-secondary dark:text-dark-accentBlue" />
                    Priority Missing Competencies
                  </div>
                  <div className="text-brand-textMuted dark:text-dark-textMuted text-[10px]">
                    High Priority: Machine Learning, Scikit-Learn
                  </div>
                </div>

                <div className="text-center pt-1">
                  <Link
                    to="/dashboard"
                    className="text-[11px] font-medium text-brand-secondary dark:text-dark-accentBlue hover:underline inline-flex items-center gap-1"
                  >
                    View Interactive Dashboard <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section id="how-it-works" className="py-20 bg-white dark:bg-dark-card border-b border-brand-border dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
              Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary dark:text-dark-text">
              How Smart Career Mentor Works
            </h2>
            <p className="text-xs sm:text-sm text-brand-textMuted dark:text-dark-textMuted">
              Four structured phases that transform raw credentials into a clear career vector.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-lg bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border space-y-3">
              <div className="w-10 h-10 rounded bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border flex items-center justify-center font-bold text-brand-primary dark:text-dark-accentBlue text-sm">
                01
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Ingest & Extract</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Upload your resume or enter your credentials. Our deterministic NLP engine extracts technologies, libraries, and frameworks into verified skill tags.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border space-y-3">
              <div className="w-10 h-10 rounded bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border flex items-center justify-center font-bold text-brand-primary dark:text-dark-accentBlue text-sm">
                02
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Calculate Alignment</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Your profile is evaluated against 9 core technology career roles using weighted cosine similarity and core requirement thresholds.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border space-y-3">
              <div className="w-10 h-10 rounded bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border flex items-center justify-center font-bold text-brand-primary dark:text-dark-accentBlue text-sm">
                03
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Prioritize Skill Gaps</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Gaps are categorized into High, Medium, and Low priorities. Clicking any missing skill delivers vetted tutorials, documentation, and practice plans.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border space-y-3">
              <div className="w-10 h-10 rounded bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border flex items-center justify-center font-bold text-brand-primary dark:text-dark-accentBlue text-sm">
                04
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Simulate & Execute</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Use the What-If Simulator to experiment with hypothetical skills without touching your real profile, then track your mastery roadmap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAIN FEATURES */}
      <section id="features" className="py-20 bg-brand-bg dark:bg-dark-bg border-b border-brand-border dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary dark:text-dark-text">
              Engineered for Genuine Career Advancement
            </h2>
            <p className="text-xs sm:text-sm text-brand-textMuted dark:text-dark-textMuted">
              Built on verified benchmarks, explicit formulas, and structured curriculum logic.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border space-y-3 shadow-subtle">
              <div className="w-9 h-9 rounded bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Resume Skill Extraction</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Upload PDF or DOCX files. PyMuPDF and python-docx extract your true skills, education, and experience milestones with full user confirmation control.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border space-y-3 shadow-subtle">
              <div className="w-9 h-9 rounded bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue flex items-center justify-center">
                <BarChart2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Role Matching Engine</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Evaluates your skillset across Data Science, AI Engineering, Machine Learning, Data Analytics, BI, and Software Development with transparent math.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border space-y-3 shadow-subtle">
              <div className="w-9 h-9 rounded bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Skill Gap Diagnostics</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Never guess what to study next. Priority rankings classify required core competencies vs preferred bonuses with direct links to authentic learning resources.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border space-y-3 shadow-subtle">
              <div className="w-9 h-9 rounded bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">What-If Career Simulator</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Experiment with adding or dropping competencies in a sandboxed scenario. Compare deltas against your current profile without overwriting data.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border space-y-3 shadow-subtle">
              <div className="w-9 h-9 rounded bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Personalized Roadmaps</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                A 3-stage mastery track (Beginner, Intermediate, Advanced) with customized tasks, project milestones, and progress tracking saved permanently in PostgreSQL.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border space-y-3 shadow-subtle">
              <div className="w-9 h-9 rounded bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Enterprise Data Privacy</h3>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                Strict per-user data isolation, password hashing with bcrypt, JWT authorization tokens, and complete account deletion control.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CAREER EXPLORATION SHOWCASE */}
      <section className="py-20 bg-white dark:bg-dark-card border-b border-brand-border dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
                High-Growth Sectors
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary dark:text-dark-text mt-1">
                Explore Core Career Specializations
              </h2>
            </div>
            <Link
              to="/careers"
              className="mt-4 md:mt-0 text-xs font-semibold text-brand-secondary dark:text-dark-accentBlue hover:underline inline-flex items-center gap-1"
            >
              Browse All 9 Career Tracks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Data Scientist',
                desc: 'Designs statistical models, machine learning algorithms, and exploratory frameworks.',
                salary: '$115,000 - $165,000',
                skills: ['Python', 'SQL', 'Machine Learning', 'Pandas', 'Statistics']
              },
              {
                title: 'AI Engineer',
                desc: 'Architects and integrates large language models, RAG pipelines, and vector databases.',
                salary: '$135,000 - $190,000',
                skills: ['Python', 'Large Language Models', 'PyTorch', 'Vector Databases', 'NLP']
              },
              {
                title: 'Data Analyst',
                desc: 'Translates numbers into business insights using SQL, BI dashboards, and metric telemetry.',
                salary: '$75,000 - $110,000',
                skills: ['SQL', 'Excel', 'Tableau', 'Power BI', 'Data Visualization']
              }
            ].map((role) => (
              <div key={role.title} className="p-6 rounded-lg bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-base font-semibold text-brand-text dark:text-dark-text">{role.title}</h3>
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      {role.salary}
                    </span>
                  </div>
                  <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mb-4">
                    {role.desc}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {role.skills.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border text-brand-text dark:text-dark-text font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  to={`/careers`}
                  className="text-xs font-semibold text-brand-primary dark:text-dark-accentBlue hover:underline inline-flex items-center gap-1"
                >
                  Inspect Role Requirements <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION */}
      <section className="py-20 bg-brand-primary text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            Ready to Navigate Your Next Career Move?
          </h2>
          <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
            Upload your resume or set up your skills in under three minutes to see your transparent alignment report.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/register"
              className="px-6 py-2.5 rounded-md text-sm font-semibold text-brand-primary bg-white hover:bg-slate-100 transition shadow-subtle"
            >
              Create Free Account
            </Link>
            <Link
              to="/careers"
              className="px-6 py-2.5 rounded-md text-sm font-semibold text-white bg-brand-secondary hover:bg-brand-secondary/80 border border-white/20 transition"
            >
              Explore Job Profiles
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
