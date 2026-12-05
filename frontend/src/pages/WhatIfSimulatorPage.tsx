import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  Cpu, Sparkles, Plus, Trash2, RotateCcw, 
  Bookmark, CheckCircle2, TrendingUp, AlertCircle, ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { JobRole, WhatIfSimulation, WhatIfScenario } from '../types';
import { ScoreBadge } from '../components/ScoreBadge';

export const WhatIfSimulatorPage: React.FC = () => {
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [targetRoleSlug, setTargetRoleSlug] = useState<string>('ai-engineer');
  const [addedSkills, setAddedSkills] = useState<string[]>(['Large Language Models', 'PyTorch']);
  const [removedSkills, setRemovedSkills] = useState<string[]>([]);
  const [hypoProjects, setHypoProjects] = useState<string[]>(['RAG Search System']);
  const [newSkillInput, setNewSkillInput] = useState<string>('');
  const [newProjInput, setNewProjInput] = useState<string>('');

  const [simulation, setSimulation] = useState<WhatIfSimulation | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [savedScenarios, setSavedScenarios] = useState<WhatIfScenario[]>([]);
  const [scenarioName, setScenarioName] = useState<string>('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.getCareers(),
      api.getScenarios()
    ]).then(([rolesRes, scenariosRes]) => {
      setRoles(rolesRes);
      setSavedScenarios(scenariosRes);
    }).catch(() => {});
  }, []);

  const runSimulation = () => {
    setSimulating(true);
    api.simulateWhatIf({
      target_role_slug: targetRoleSlug,
      added_skills: addedSkills,
      removed_skills: removedSkills,
      hypothetical_projects: hypoProjects
    }).then(res => {
      setSimulation(res);
    }).catch(err => {
      console.error(err);
    }).finally(() => {
      setSimulating(false);
      setLoading(false);
    });
  };

  useEffect(() => {
    runSimulation();
  }, [targetRoleSlug, addedSkills, removedSkills, hypoProjects]);

  const handleAddSkill = () => {
    const trimmed = newSkillInput.trim();
    if (trimmed && !addedSkills.includes(trimmed)) {
      setAddedSkills([...addedSkills, trimmed]);
      setNewSkillInput('');
    }
  };

  const handleRemoveAddedSkill = (s: string) => {
    setAddedSkills(addedSkills.filter(x => x !== s));
  };

  const handleToggleDropExisting = (s: string) => {
    if (removedSkills.includes(s)) {
      setRemovedSkills(removedSkills.filter(x => x !== s));
    } else {
      setRemovedSkills([...removedSkills, s]);
    }
  };

  const handleAddProject = () => {
    const trimmed = newProjInput.trim();
    if (trimmed && !hypoProjects.includes(trimmed)) {
      setHypoProjects([...hypoProjects, trimmed]);
      setNewProjInput('');
    }
  };

  const handleReset = () => {
    setAddedSkills([]);
    setRemovedSkills([]);
    setHypoProjects([]);
  };

  const handleSaveScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenarioName.trim()) return;

    try {
      const saved = await api.saveScenario({
        scenario_name: scenarioName.trim(),
        target_role_slug: targetRoleSlug,
        added_skills: addedSkills,
        removed_skills: removedSkills,
        hypothetical_projects: hypoProjects
      });
      setSavedScenarios([saved, ...savedScenarios]);
      setScenarioName('');
      setSaveSuccessMsg(`Scenario "${saved.scenario_name}" saved to your sandbox library!`);
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteScenario = async (id: number) => {
    try {
      await api.deleteScenario(id);
      setSavedScenarios(savedScenarios.filter(s => s.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-brand-border dark:border-dark-border">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text flex items-center gap-2">
                <Cpu className="w-5 h-5 text-brand-secondary dark:text-dark-accentBlue" />
                What-If Career Simulator
              </h1>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                Experiment with hypothetical skills and projects in an isolated sandbox. Your permanent profile is strictly preserved.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-brand-textMuted dark:text-dark-textMuted">Target Role:</label>
              <select
                value={targetRoleSlug}
                onChange={(e) => setTargetRoleSlug(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-card text-brand-primary dark:text-dark-text focus:outline-none"
              >
                {roles.map(r => (
                  <option key={r.slug} value={r.slug}>{r.title}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Strict Isolation Notice */}
          <div className="p-3.5 rounded-lg bg-brand-lightblue/50 dark:bg-dark-card border border-brand-border dark:border-dark-border flex items-center justify-between text-xs text-brand-text dark:text-dark-text">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
              <strong>Sandboxed Mode:</strong> Changes simulated here are purely exploratory and will never overwrite your permanent database profile.
            </span>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-[11px] text-brand-secondary dark:text-dark-accentBlue font-semibold hover:underline"
            >
              <RotateCcw className="w-3 h-3" /> Reset Variables
            </button>
          </div>

          {saveSuccessMsg && (
            <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{saveSuccessMsg}</span>
            </div>
          )}

          {/* Interactive Simulation Dashboard (Comparison) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left 5 Cols: Simulator Controls & Variables */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Add Hypothetical Skills */}
              <div className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                  1. Add Hypothetical Skills
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                    placeholder="e.g. PyTorch, Docker, Kubernetes..."
                    className="flex-1 px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-brand-primary dark:bg-brand-secondary rounded-md"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {addedSkills.map(s => (
                    <span key={s} className="px-2.5 py-1 rounded text-xs bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1 font-medium">
                      + {s}
                      <button onClick={() => handleRemoveAddedSkill(s)} className="hover:opacity-75 ml-1">✕</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Drop Existing Skills (Toggle to see impact) */}
              <div className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                  2. Drop Current Skills (Test Redundancy)
                </h3>
                <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                  Click any skill to simulate dropping it from your profile:
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {simulation?.baseline_skills.map(s => {
                    const isDropped = removedSkills.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleToggleDropExisting(s)}
                        className={`px-2.5 py-1 rounded text-xs border font-medium transition ${
                          isDropped
                            ? 'bg-rose-50 text-rose-800 border-rose-300 line-through dark:bg-rose-950/40 dark:text-rose-300'
                            : 'bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text border-brand-border dark:border-dark-border hover:bg-slate-50'
                        }`}
                      >
                        {isDropped ? `Dropped: ${s}` : s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add Hypothetical Projects */}
              <div className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                  3. Add Hypothetical Portfolio Projects
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newProjInput}
                    onChange={(e) => setNewProjInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddProject())}
                    placeholder="e.g. Distributed Spark Streaming Cluster..."
                    className="flex-1 px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddProject}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-brand-primary dark:bg-brand-secondary rounded-md"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-1 pt-1">
                  {hypoProjects.map((p, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded bg-brand-bg dark:bg-dark-bg text-xs border border-brand-border dark:border-dark-border">
                      <span>{p}</span>
                      <button onClick={() => setHypoProjects(hypoProjects.filter((_, i) => i !== idx))} className="text-brand-textMuted hover:text-rose-600">✕</button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Scenario Form */}
              <form onSubmit={handleSaveScenario} className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                  Save Simulation Scenario
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="e.g. AI Pivot 6-Month Plan"
                    className="flex-1 px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-brand-primary dark:bg-brand-secondary rounded-md"
                  >
                    <Bookmark className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              </form>

            </div>

            {/* Right 7 Cols: Real vs Hypothetical Side-by-Side Comparison */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Dynamic Delta Score Banner */}
              <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-card space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-brand-border dark:border-dark-border">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
                      Simulation Outcome
                    </span>
                    <h2 className="text-lg font-bold text-brand-primary dark:text-dark-text">
                      Target: {simulation?.target_role_title}
                    </h2>
                  </div>

                  {simulation && (
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-brand-textMuted block">Score Delta</span>
                        <span className={`text-base font-bold ${
                          simulation.score_delta > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : simulation.score_delta < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-brand-textMuted'
                        }`}>
                          {simulation.score_delta > 0 ? `+${simulation.score_delta}%` : `${simulation.score_delta}%`}
                        </span>
                      </div>
                      <ScoreBadge score={simulation.simulated_score} size="lg" showLabel />
                    </div>
                  )}
                </div>

                <p className="text-xs text-brand-text dark:text-dark-text bg-brand-bg dark:bg-dark-bg p-3 rounded-lg border border-brand-border dark:border-dark-border leading-relaxed">
                  {simulation?.impact_analysis}
                </p>

                {/* Side-by-Side Comparison Columns */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {/* Current Profile */}
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-dark-bg/60 border border-brand-border dark:border-dark-border space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-brand-border dark:border-dark-border">
                      <span className="text-xs font-bold text-brand-text dark:text-dark-text">
                        Current Profile
                      </span>
                      <ScoreBadge score={simulation?.baseline_score || 0} size="sm" />
                    </div>

                    <div className="space-y-1 text-xs">
                      <span className="text-[10px] font-semibold text-brand-textMuted block">Active Skills:</span>
                      <div className="flex flex-wrap gap-1">
                        {simulation?.baseline_skills.map(s => (
                          <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 text-xs pt-1">
                      <span className="text-[10px] font-semibold text-rose-700 dark:text-rose-400 block">Remaining Gaps:</span>
                      <div className="flex flex-wrap gap-1">
                        {simulation?.baseline_missing_skills.map(s => (
                          <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Simulated Profile */}
                  <div className="p-4 rounded-lg bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-300/80 dark:border-emerald-800/60 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-emerald-200 dark:border-emerald-800/40">
                      <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                        What-If Profile
                      </span>
                      <ScoreBadge score={simulation?.simulated_score || 0} size="sm" />
                    </div>

                    <div className="space-y-1 text-xs">
                      <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-400 block">Simulated Skills:</span>
                      <div className="flex flex-wrap gap-1">
                        {simulation?.simulated_skills.map(s => (
                          <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-white dark:bg-dark-card text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 text-xs pt-1">
                      <span className="text-[10px] font-semibold text-brand-textMuted dark:text-dark-textMuted block">Unresolved Gaps:</span>
                      <div className="flex flex-wrap gap-1">
                        {simulation?.simulated_missing_skills.length === 0 ? (
                          <span className="text-[10px] text-emerald-700 font-medium italic">No remaining gaps!</span>
                        ) : (
                          simulation?.simulated_missing_skills.map(s => (
                            <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-dark-card border border-brand-border dark:border-dark-border text-brand-textMuted">
                              {s}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Saved Scenarios Archive */}
              <div className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                  Saved Simulation Archive ({savedScenarios.length})
                </h3>

                {savedScenarios.length === 0 ? (
                  <p className="text-xs text-brand-textMuted italic">
                    No scenarios saved yet. Use the form on the left to save customized simulation projections.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {savedScenarios.map(sc => (
                      <div key={sc.id} className="p-3.5 rounded-lg bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border flex justify-between items-start gap-3">
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-brand-primary dark:text-dark-text">{sc.scenario_name}</span>
                            <span className="text-[10px] text-brand-textMuted">({sc.target_role})</span>
                          </div>
                          <div className="text-[11px] text-brand-textMuted">
                            Baseline: {Math.round(sc.baseline_score)}% → Simulated: <strong className="text-emerald-600">{Math.round(sc.simulated_score)}%</strong>
                          </div>
                          <div className="text-[10px] text-brand-textMuted">
                            Added: {sc.added_skills.join(', ') || 'None'}
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteScenario(sc.id)}
                          className="text-brand-textMuted hover:text-rose-600 transition p-1"
                          title="Delete scenario"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>

        </main>
      </div>
    </div>
  );
};
