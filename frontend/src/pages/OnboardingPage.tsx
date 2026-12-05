import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Compass, Check, ArrowRight, Plus, X } from 'lucide-react';
import { api } from '../services/api';

const POPULAR_SKILLS = [
  'Python', 'SQL', 'Machine Learning', 'Data Analysis', 'Pandas',
  'Tableau', 'Power BI', 'FastAPI', 'Docker', 'Git', 'React',
  'Large Language Models', 'PyTorch', 'Scikit-Learn', 'Statistics'
];

export const OnboardingPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [education, setEducation] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Entry Level');
  const [skills, setSkills] = useState<string[]>(['Python', 'SQL']);
  const [customSkill, setCustomSkill] = useState('');
  const [careerInterests, setCareerInterests] = useState('');
  const [careerGoals, setCareerGoals] = useState('');
  const [preferredFields, setPreferredFields] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const toggleSkill = (skill: string) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter(s => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const addCustomSkill = () => {
    if (customSkill.trim() && !skills.includes(customSkill.trim())) {
      setSkills([...skills, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await api.completeOnboarding({
        education,
        experience_level: experienceLevel,
        skills,
        career_interests: careerInterests,
        career_goals: careerGoals,
        preferred_fields: preferredFields
      });
      navigate('/dashboard');
    } catch {
      // Navigate to dashboard regardless to not block user
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-xl bg-white dark:bg-dark-card p-8 rounded-xl border border-brand-border dark:border-dark-border shadow-card space-y-6">
          
          {/* Header & Steps Indicator */}
          <div className="flex items-center justify-between pb-4 border-b border-brand-border dark:border-dark-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-primary dark:bg-brand-secondary flex items-center justify-center text-white">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">Career Setup</h3>
                <span className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                  Step {step} of 3
                </span>
              </div>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-xs text-brand-textMuted dark:text-dark-textMuted hover:text-brand-primary dark:hover:text-dark-text"
            >
              Skip to Dashboard
            </button>
          </div>

          {/* STEP 1: Background & Experience */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-brand-primary dark:text-dark-text">
                  What is your background and experience level?
                </h2>
                <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                  This calibrates the starting milestone of your personalized career roadmaps.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Highest Degree or Primary Education
                </label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. B.S. in Computer Science or Self-Taught Developer"
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-2">
                  Experience Tier
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['Entry Level', 'Mid Level', 'Senior'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setExperienceLevel(lvl)}
                      className={`p-3 text-xs font-medium rounded-md border text-center transition ${
                        experienceLevel === lvl
                          ? 'border-brand-primary dark:border-dark-accentBlue bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue font-semibold shadow-subtle'
                          : 'border-brand-border dark:border-dark-border text-brand-text dark:text-dark-text hover:bg-slate-50 dark:hover:bg-dark-bg'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-md text-xs font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary shadow-subtle transition"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Skills Selection */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-brand-primary dark:text-dark-text">
                  Select your current skills
                </h2>
                <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                  Pick the tools and technologies you are familiar with. You can also upload a resume later.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {POPULAR_SKILLS.map((s) => {
                  const selected = skills.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSkill(s)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs border font-medium transition ${
                        selected
                          ? 'bg-brand-primary text-white border-brand-primary dark:bg-brand-secondary dark:border-brand-secondary shadow-subtle'
                          : 'bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text border-brand-border dark:border-dark-border hover:bg-slate-50'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                      <span>{s}</span>
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Skill */}
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
                  placeholder="Add another skill (e.g. Snowflake, Kubernetes)..."
                  className="flex-1 px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="px-3 py-1.5 text-xs font-medium border border-brand-border dark:border-dark-border rounded-md hover:bg-slate-50 dark:hover:bg-dark-bg flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-xs font-medium text-brand-textMuted dark:text-dark-textMuted hover:text-brand-text"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-md text-xs font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary shadow-subtle transition"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Goals & Interests */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-brand-primary dark:text-dark-text">
                  Your Career Focus & Goals
                </h2>
                <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                  Helps our recommendation engine prioritize roles you actually care about.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Primary Roles of Interest
                </label>
                <input
                  type="text"
                  value={careerInterests}
                  onChange={(e) => setCareerInterests(e.target.value)}
                  placeholder="e.g. Data Scientist, AI Engineer, Machine Learning"
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Target Industries or Domains
                </label>
                <input
                  type="text"
                  value={preferredFields}
                  onChange={(e) => setPreferredFields(e.target.value)}
                  placeholder="e.g. Healthcare, FinTech, Enterprise SaaS, Autonomous Systems"
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Primary 12-Month Goal
                </label>
                <textarea
                  rows={2}
                  value={careerGoals}
                  onChange={(e) => setCareerGoals(e.target.value)}
                  placeholder="e.g. Transition from Data Analyst to Junior Machine Learning Engineer..."
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-xs font-medium text-brand-textMuted dark:text-dark-textMuted hover:text-brand-text"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleFinish}
                  className="inline-flex items-center gap-2 px-6 py-2 rounded-md text-xs font-semibold text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary shadow-subtle transition disabled:opacity-50"
                >
                  {loading ? 'Finalizing Setup...' : 'Launch Dashboard'}
                  {!loading && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      <Footer />
    </div>
  );
};
