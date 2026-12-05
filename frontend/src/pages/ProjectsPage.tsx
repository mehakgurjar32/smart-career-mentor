import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  FolderGit2, Bookmark, Check, Sparkles, Wrench, 
  Target, GraduationCap 
} from 'lucide-react';
import { api } from '../services/api';
import { Project } from '../types';

export const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(true);

  const loadProjects = () => {
    setLoading(true);
    api.getProjects(difficultyFilter)
      .then(res => setProjects(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, [difficultyFilter]);

  const handleToggleSave = async (id: number) => {
    try {
      const res = await api.toggleSaveProject(id);
      setProjects(projects.map(p => p.id === id ? { ...p, is_saved: res.is_saved } : p));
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
                <FolderGit2 className="w-5 h-5 text-brand-secondary dark:text-dark-accentBlue" />
                Portfolio Project Recommendations
              </h1>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                Industry-style portfolio projects crafted to demonstrate competency in required skills and bridge critical gaps.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs text-brand-textMuted dark:text-dark-textMuted">Difficulty:</label>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-card text-brand-text dark:text-dark-text"
              >
                <option value="All">All Tiers</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Projects Grid */}
          {loading ? (
            <div className="py-20 flex justify-center">
              <div className="w-8 h-8 border-2 border-brand-primary dark:border-dark-accentBlue border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-16 text-xs text-brand-textMuted bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border p-8">
              No project specifications found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle flex flex-col justify-between space-y-4 hover:border-brand-secondary/40 transition"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
                        {proj.role_category}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue border border-brand-border dark:border-dark-border">
                        {proj.difficulty}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-brand-primary dark:text-dark-text">
                      {proj.title}
                    </h3>

                    <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
                      {proj.description}
                    </p>

                    <div className="p-3 rounded-lg bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border space-y-1.5 text-xs">
                      <div className="font-semibold text-brand-text dark:text-dark-text flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-brand-secondary dark:text-dark-accentBlue" />
                        Learning Outcome:
                      </div>
                      <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                        {proj.learning_outcome}
                      </p>
                    </div>

                    {/* Required Skills & Tools */}
                    <div className="space-y-2 pt-1 text-xs">
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-brand-textMuted dark:text-dark-textMuted block mb-1">
                          Skills Exercised:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {proj.required_skills.map((s) => (
                            <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-dark-card border border-brand-border dark:border-dark-border text-brand-text dark:text-dark-text font-medium">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {proj.tools && proj.tools.length > 0 && (
                        <div>
                          <span className="text-[10px] font-semibold uppercase text-brand-textMuted dark:text-dark-textMuted block mb-1">
                            Tools Applied:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {proj.tools.map((t) => (
                              <span key={t} className="px-2 py-0.5 rounded text-[10px] bg-brand-lightblue/50 dark:bg-dark-bg text-brand-textMuted dark:text-dark-textMuted">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-brand-border dark:border-dark-border flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleToggleSave(proj.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                        proj.is_saved
                          ? 'bg-emerald-600 text-white'
                          : 'bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary text-white shadow-subtle'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {proj.is_saved ? 'Saved in Portfolio' : 'Add to My Roadmap'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
