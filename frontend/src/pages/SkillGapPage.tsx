import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  Layers, CheckCircle2, AlertTriangle, ExternalLink, 
  Lightbulb, BookOpen, Compass, ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { SkillGapResponse, SkillGapDetail, JobRole } from '../types';
import { ScoreBadge } from '../components/ScoreBadge';

export const SkillGapPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentRoleSlug = searchParams.get('role_slug') || 'data-scientist';

  const [roles, setRoles] = useState<JobRole[]>([]);
  const [gapData, setGapData] = useState<SkillGapResponse | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillGapDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCareers().then(res => setRoles(res)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api.getSkillGap(currentRoleSlug)
      .then(res => {
        setGapData(res);
        if (res.missing_skills && res.missing_skills.length > 0) {
          setSelectedSkill(res.missing_skills[0]);
        } else {
          setSelectedSkill(null);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [currentRoleSlug]);

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSlug = e.target.value;
    setSearchParams({ role_slug: newSlug });
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header & Target Role Selector */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-brand-border dark:border-dark-border">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text flex items-center gap-2">
                <Layers className="w-5 h-5 text-brand-secondary dark:text-dark-accentBlue" />
                Skill Gap Analysis
              </h1>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                Diagnose exactly which competencies you have vs. what you need to acquire for your target career role.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-brand-textMuted dark:text-dark-textMuted">
                Target Role:
              </label>
              <select
                value={currentRoleSlug}
                onChange={handleRoleChange}
                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-card text-brand-primary dark:text-dark-text focus:outline-none"
              >
                {roles.map(r => (
                  <option key={r.slug} value={r.slug}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <div className="w-8 h-8 border-2 border-brand-primary dark:border-dark-accentBlue border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : !gapData ? (
            <div className="text-center py-12 text-xs text-brand-textMuted">
              No gap data available for this role.
            </div>
          ) : (
            <>
              {/* Score Summary Banner */}
              <div className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
                    Current Alignment
                  </span>
                  <h2 className="text-lg font-bold text-brand-text dark:text-dark-text">
                    {gapData.role_title}
                  </h2>
                  <p className="text-xs text-brand-textMuted dark:text-dark-textMuted">
                    You currently have {gapData.existing_skills.length} verified competencies and {gapData.missing_skills.length} identified gaps.
                  </p>
                </div>
                <ScoreBadge score={gapData.alignment_score} size="lg" showLabel />
              </div>

              {/* Interactive Gap Breakdown Split View */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left 6 Cols: Gaps List Sorted by High, Medium, Low Priority */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                    Prioritized Missing Competencies
                  </div>

                  {gapData.missing_skills.length === 0 ? (
                    <div className="p-6 text-center bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border text-xs text-emerald-700 dark:text-emerald-400">
                      🎉 Outstanding! You have matched all required and preferred competencies for this role.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {gapData.missing_skills.map((skill) => {
                        const isSelected = selectedSkill?.skill_name === skill.skill_name;
                        const isHigh = skill.priority === 'High';
                        return (
                          <div
                            key={skill.skill_name}
                            onClick={() => setSelectedSkill(skill)}
                            className={`p-4 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                              isSelected
                                ? 'bg-brand-lightblue/50 dark:bg-dark-card border-brand-primary dark:border-dark-accentBlue shadow-subtle'
                                : 'bg-white dark:bg-dark-card border-brand-border dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/60'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-brand-text dark:text-dark-text">
                                  {skill.skill_name}
                                </span>
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                                  isHigh
                                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                }`}>
                                  {skill.priority} Priority
                                </span>
                              </div>
                              <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                                {skill.description}
                              </p>
                            </div>

                            <ArrowRight className={`w-4 h-4 shrink-0 transition ${
                              isSelected ? 'text-brand-primary dark:text-dark-accentBlue translate-x-1' : 'text-brand-textMuted'
                            }`} />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Existing Skills Box */}
                  <div className="p-4 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-2">
                    <span className="text-xs font-semibold text-brand-text dark:text-dark-text block">
                      Currently Satisfied Skills ({gapData.existing_skills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {gapData.existing_skills.map(s => (
                        <span key={s} className="px-2 py-0.5 rounded text-[11px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right 6 Cols: Selected Skill Deep-Dive & Learning Resources */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                    Learning Actions & Practice Suggestions
                  </div>

                  {selectedSkill ? (
                    <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-5">
                      <div className="pb-3 border-b border-brand-border dark:border-dark-border">
                        <div className="flex justify-between items-center mb-1">
                          <h3 className="text-base font-bold text-brand-primary dark:text-dark-text">
                            Skill: {selectedSkill.skill_name}
                          </h3>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                            selectedSkill.priority === 'High'
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                          }`}>
                            {selectedSkill.priority} Priority
                          </span>
                        </div>
                        <p className="text-xs text-brand-textMuted dark:text-dark-textMuted">
                          {selectedSkill.description}
                        </p>
                      </div>

                      {/* Practice Suggestions */}
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-brand-text dark:text-dark-text flex items-center gap-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                          Recommended Practice Exercises:
                        </div>
                        <ul className="space-y-1.5 text-xs text-brand-textMuted dark:text-dark-textMuted">
                          {selectedSkill.practice_suggestions.map((p, i) => (
                            <li key={i} className="flex items-start gap-2 bg-brand-bg dark:bg-dark-bg p-2 rounded border border-brand-border dark:border-dark-border">
                              <span className="font-bold text-brand-primary dark:text-dark-accentBlue">•</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Recommended Vetted Learning Resources */}
                      <div className="space-y-2 pt-2">
                        <div className="text-xs font-semibold text-brand-text dark:text-dark-text flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-brand-secondary dark:text-dark-accentBlue" />
                          Curated Learning Materials:
                        </div>

                        {selectedSkill.recommended_resources && selectedSkill.recommended_resources.length > 0 ? (
                          <div className="space-y-2">
                            {selectedSkill.recommended_resources.map((res, i) => (
                              <a
                                key={i}
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block p-3 rounded-lg border border-brand-border dark:border-dark-border hover:border-brand-secondary/50 dark:hover:border-dark-accentBlue bg-white dark:bg-dark-bg transition group"
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <div>
                                    <h5 className="text-xs font-semibold text-brand-primary dark:text-dark-text group-hover:text-brand-secondary dark:group-hover:text-dark-accentBlue transition flex items-center gap-1">
                                      {res.title}
                                      <ExternalLink className="w-3 h-3 text-brand-textMuted" />
                                    </h5>
                                    <div className="text-[10px] text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                                      Source: {res.provider_source} • {res.difficulty} • {res.duration}
                                    </div>
                                  </div>
                                </div>
                              </a>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-brand-textMuted dark:text-dark-textMuted italic">
                            Official documentation and community modules can be accessed in the Learning Resources catalog.
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-brand-border dark:border-dark-border flex justify-between items-center text-xs">
                        <Link
                          to={`/resources?skill=${encodeURIComponent(selectedSkill.skill_name)}`}
                          className="text-brand-secondary dark:text-dark-accentBlue font-medium hover:underline inline-flex items-center gap-1"
                        >
                          Find more resources for {selectedSkill.skill_name} →
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-brand-textMuted bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border">
                      Select a missing competency from the left to view practice suggestions and verified resources.
                    </div>
                  )}
                </div>

              </div>
            </>
          )}

        </main>
      </div>
    </div>
  );
};
