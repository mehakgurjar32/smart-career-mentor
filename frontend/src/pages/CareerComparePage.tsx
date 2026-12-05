import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { ArrowLeft, ArrowLeftRight, Check, X, Layers } from 'lucide-react';
import { api } from '../services/api';
import { JobRole } from '../types';

export const CareerComparePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const slugsParam = searchParams.get('slugs') || '';
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const slugList = slugsParam.split(',').filter(Boolean);
    if (slugList.length >= 2) {
      api.compareCareers(slugList)
        .then(res => setRoles(res))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [slugsParam]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-brand-primary dark:border-dark-accentBlue border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (roles.length < 2) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-3">
          <h2 className="text-base font-bold">Please select at least 2 careers from the Explorer to compare.</h2>
          <Link to="/careers" className="text-xs text-brand-secondary dark:text-dark-accentBlue underline">
            Return to Career Explorer
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
          <div>
            <Link
              to="/careers"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-textMuted dark:text-dark-textMuted hover:text-brand-primary dark:hover:text-dark-text"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Explorer
            </Link>
          </div>

          <div className="pb-4 border-b border-brand-border dark:border-dark-border">
            <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text flex items-center gap-2">
              <ArrowLeftRight className="w-5 h-5 text-brand-secondary dark:text-dark-accentBlue" />
              Side-by-Side Career Comparison
            </h1>
            <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
              Compare core competencies, salary benchmarks, and daily responsibilities across selected specializations.
            </p>
          </div>

          <div className="overflow-x-auto">
            <div className={`grid gap-6 ${roles.length === 2 ? 'grid-cols-2' : 'grid-cols-3'} min-w-[700px]`}>
              {roles.map((r) => (
                <div key={r.id} className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-5">
                  <div className="pb-3 border-b border-brand-border dark:border-dark-border">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue block">
                      {r.category}
                    </span>
                    <h2 className="text-lg font-bold text-brand-primary dark:text-dark-text">
                      {r.title}
                    </h2>
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                      {r.average_salary_range}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-brand-textMuted dark:text-dark-textMuted mb-2">
                      Core Required Skills
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {r.required_skills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded text-[11px] bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue font-medium border border-brand-border dark:border-dark-border">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-brand-textMuted dark:text-dark-textMuted mb-2">
                      Preferred Skills
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {r.preferred_skills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded text-[11px] bg-slate-50 dark:bg-dark-bg text-brand-text dark:text-dark-text border border-brand-border dark:border-dark-border">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-brand-textMuted dark:text-dark-textMuted mb-2">
                      Tools & Stack
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {r.tools.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-dark-bg text-brand-textMuted dark:text-dark-textMuted border border-brand-border dark:border-dark-border">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      to={`/skill-gap?role_slug=${r.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary rounded-md shadow-subtle transition"
                    >
                      <Layers className="w-3.5 h-3.5" /> Gap Analysis for {r.title}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};
