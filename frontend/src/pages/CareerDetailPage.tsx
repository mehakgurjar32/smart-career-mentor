import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  Compass, ArrowLeft, ArrowRight, CheckCircle2, 
  Layers, Map, Briefcase, Wrench, GraduationCap
} from 'lucide-react';
import { api } from '../services/api';
import { JobRole } from '../types';

export const CareerDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [role, setRole] = useState<JobRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      api.getCareerDetail(slug)
        .then(res => setRole(res))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [slug]);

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

  if (!role) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-3">
          <h2 className="text-base font-bold">Career role not found.</h2>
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

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-5xl mx-auto w-full">
          {/* Back Nav */}
          <div>
            <Link
              to="/careers"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-textMuted dark:text-dark-textMuted hover:text-brand-primary dark:hover:text-dark-text"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to All Careers
            </Link>
          </div>

          {/* Hero Header */}
          <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
                  {role.category}
                </span>
                <h1 className="text-2xl font-bold text-brand-primary dark:text-dark-text">
                  {role.title}
                </h1>
              </div>

              <div className="text-right">
                <span className="text-xs text-brand-textMuted dark:text-dark-textMuted block">
                  Typical Compensation
                </span>
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {role.average_salary_range}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-brand-text dark:text-dark-text leading-relaxed">
              {role.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={`/skill-gap?role_slug=${role.slug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary rounded-md shadow-subtle transition"
              >
                <Layers className="w-3.5 h-3.5" />
                Analyze My Skill Gap
              </Link>
              <Link
                to={`/roadmap?role_slug=${role.slug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-brand-text dark:text-dark-text bg-white dark:bg-dark-bg border border-brand-border dark:border-dark-border hover:bg-slate-50 rounded-md transition shadow-subtle"
              >
                <Map className="w-3.5 h-3.5" />
                Generate Learning Roadmap
              </Link>
            </div>
          </div>

          {/* 2-Column Specs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Responsibilities */}
            <div className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
                Key Responsibilities
              </h3>
              <ul className="space-y-2 text-xs text-brand-text dark:text-dark-text">
                {role.responsibilities.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-secondary dark:text-dark-accentBlue shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Learning Requirements */}
            <div className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
                Learning Milestones
              </h3>
              <ul className="space-y-2 text-xs text-brand-text dark:text-dark-text">
                {role.learning_requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary dark:bg-dark-accentBlue shrink-0 mt-1.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Skills & Tools Card */}
          <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted flex items-center gap-2">
              <Wrench className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
              Technical Stack & Competencies
            </h3>

            <div className="space-y-3">
              <div>
                <span className="text-xs font-semibold text-brand-text dark:text-dark-text block mb-1.5">
                  Core Required Skills (Weighted 70% in Alignment Engine):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {role.required_skills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded text-xs bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue font-medium border border-brand-border dark:border-dark-border"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-brand-text dark:text-dark-text block mb-1.5">
                  Preferred / Advanced Competencies:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {role.preferred_skills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded text-xs bg-slate-50 dark:bg-dark-bg text-brand-text dark:text-dark-text border border-brand-border dark:border-dark-border"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-brand-text dark:text-dark-text block mb-1.5">
                  Standard Industry Tools & Frameworks:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {role.tools.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded text-xs bg-slate-100 dark:bg-dark-card text-brand-textMuted dark:text-dark-textMuted border border-brand-border dark:border-dark-border"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Related Paths */}
          {role.related_paths && role.related_paths.length > 0 && (
            <div className="p-4 bg-brand-bg dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border flex items-center justify-between text-xs">
              <span className="font-medium text-brand-text dark:text-dark-text">
                Related Career Trajectories:
              </span>
              <div className="flex gap-2">
                {role.related_paths.map((p) => (
                  <Link
                    key={p}
                    to={`/careers/${p}`}
                    className="capitalize font-semibold text-brand-secondary dark:text-dark-accentBlue hover:underline"
                  >
                    {p.replace(/-/g, ' ')} →
                  </Link>
                ))}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
