import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  BookOpen, Bookmark, CheckCircle2, ExternalLink, 
  Search, Filter, Clock, Check
} from 'lucide-react';
import { api } from '../services/api';
import { LearningResource } from '../types';

export const LearningResourcesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialSkill = searchParams.get('skill') || '';

  const [resources, setResources] = useState<LearningResource[]>([]);
  const [skillFilter, setSkillFilter] = useState<string>(initialSkill);
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  const loadResources = () => {
    setLoading(true);
    api.getResources(skillFilter, difficultyFilter)
      .then(res => setResources(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadResources();
  }, [difficultyFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadResources();
  };

  const handleToggleSave = async (id: number) => {
    try {
      const res = await api.toggleSaveResource(id);
      setResources(resources.map(r => r.id === id ? { ...r, is_saved: res.is_saved } : r));
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleComplete = async (id: number) => {
    try {
      const res = await api.toggleCompleteResource(id);
      setResources(resources.map(r => r.id === id ? { ...r, is_completed: res.is_completed } : r));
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
          <div className="pb-4 border-b border-brand-border dark:border-dark-border">
            <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-secondary dark:text-dark-accentBlue" />
              Curated Learning Resources
            </h1>
            <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
              Verified tutorials, interactive courses, books, and official documentation tailored to fill your career skill gaps.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
              <Search className="w-3.5 h-3.5 text-brand-textMuted dark:text-dark-textMuted absolute left-3 top-3" />
              <input
                type="text"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Filter by skill (e.g. Python, SQL)..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-card text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
              />
            </form>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label className="text-xs text-brand-textMuted dark:text-dark-textMuted">Difficulty:</label>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-card text-brand-text dark:text-dark-text"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Resources Grid */}
          {loading ? (
            <div className="py-20 flex justify-center">
              <div className="w-8 h-8 border-2 border-brand-primary dark:border-dark-accentBlue border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : resources.length === 0 ? (
            <div className="text-center py-16 text-xs text-brand-textMuted bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border p-8">
              No learning materials found matching your criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((res) => (
                <div
                  key={res.id}
                  className={`p-5 rounded-xl border transition shadow-subtle flex flex-col justify-between space-y-4 ${
                    res.is_completed
                      ? 'bg-emerald-50/20 dark:bg-emerald-950/10 border-emerald-300 dark:border-emerald-800'
                      : 'bg-white dark:bg-dark-card border-brand-border dark:border-dark-border'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
                        {res.resource_type} • {res.provider_source}
                      </span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-brand-lightblue dark:bg-dark-bg text-brand-text dark:text-dark-text border border-brand-border dark:border-dark-border">
                        {res.difficulty}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-brand-primary dark:text-dark-text mb-1">
                      {res.title}
                    </h3>

                    <p className="text-xs text-brand-textMuted dark:text-dark-textMuted line-clamp-3 mb-3">
                      {res.description}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-brand-textMuted dark:text-dark-textMuted mb-2">
                      <span className="font-medium text-brand-text dark:text-dark-text">Skill: {res.skill_name}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {res.duration}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-brand-border dark:border-dark-border flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSave(res.id)}
                        className={`p-1.5 rounded transition ${
                          res.is_saved
                            ? 'text-brand-primary dark:text-dark-accentBlue bg-brand-lightblue dark:bg-dark-bg'
                            : 'text-brand-textMuted hover:text-brand-text'
                        }`}
                        title={res.is_saved ? 'Saved' : 'Save for later'}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleComplete(res.id)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition ${
                          res.is_completed
                            ? 'bg-emerald-600 text-white'
                            : 'border border-brand-border dark:border-dark-border text-brand-textMuted hover:text-brand-text'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                        {res.is_completed ? 'Completed' : 'Mark Done'}
                      </button>
                    </div>

                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-secondary dark:text-dark-accentBlue hover:underline"
                    >
                      Visit Course <ExternalLink className="w-3 h-3" />
                    </a>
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
