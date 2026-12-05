import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  Compass, Search, ArrowRight, Layers, SlidersHorizontal, 
  Check, ArrowLeftRight
} from 'lucide-react';
import { api } from '../services/api';
import { JobRole } from '../types';

export const CareerExplorerPage: React.FC = () => {
  const [careers, setCareers] = useState<JobRole[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.getCareers(),
      api.getCareerCategories()
    ]).then(([careersRes, catRes]) => {
      setCareers(careersRes);
      setCategories(catRes);
    }).catch(err => {
      console.error('Failed to load careers', err);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    api.getCareers(searchTerm, selectedCategory)
      .then(res => setCareers(res))
      .finally(() => setLoading(false));
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setLoading(true);
    api.getCareers(searchTerm, cat)
      .then(res => setCareers(res))
      .finally(() => setLoading(false));
  };

  const toggleCompare = (slug: string) => {
    if (compareSlugs.includes(slug)) {
      setCompareSlugs(compareSlugs.filter(s => s !== slug));
    } else {
      if (compareSlugs.length >= 3) {
        alert('You can compare up to 3 roles simultaneously.');
        return;
      }
      setCompareSlugs([...compareSlugs, slug]);
    }
  };

  const launchComparison = () => {
    if (compareSlugs.length < 2) {
      alert('Please select at least 2 roles to compare.');
      return;
    }
    navigate(`/careers/compare?slugs=${compareSlugs.join(',')}`);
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
              <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text">
                Career Explorer
              </h1>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                Explore 9 industry career specializations across analytics, machine learning, and software engineering.
              </p>
            </div>

            {compareSlugs.length > 0 && (
              <div className="flex items-center gap-2 bg-brand-lightblue dark:bg-dark-card border border-brand-border dark:border-dark-border px-3 py-1.5 rounded-lg">
                <span className="text-xs font-medium text-brand-primary dark:text-dark-accentBlue">
                  {compareSlugs.length} selected
                </span>
                <button
                  type="button"
                  onClick={launchComparison}
                  disabled={compareSlugs.length < 2}
                  className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-brand-primary dark:bg-brand-secondary rounded shadow-subtle disabled:opacity-50"
                >
                  <ArrowLeftRight className="w-3 h-3" /> Compare Roles
                </button>
              </div>
            )}
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search Input */}
            <form onSubmit={handleSearch} className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-brand-textMuted dark:text-dark-textMuted absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search roles or skills (e.g. SQL)..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-card text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
              />
            </form>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                    selectedCategory === cat
                      ? 'bg-brand-primary text-white border-brand-primary dark:bg-brand-secondary dark:border-brand-secondary shadow-subtle'
                      : 'bg-white dark:bg-dark-card text-brand-text dark:text-dark-text border-brand-border dark:border-dark-border hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Careers Grid */}
          {loading ? (
            <div className="py-20 flex justify-center">
              <div className="w-8 h-8 border-2 border-brand-primary dark:border-dark-accentBlue border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : careers.length === 0 ? (
            <div className="py-16 text-center text-xs text-brand-textMuted dark:text-dark-textMuted bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border p-8">
              No career tracks match your search or filter criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {careers.map((role) => {
                const isSelectedForCompare = compareSlugs.includes(role.slug);
                return (
                  <div
                    key={role.id}
                    className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle flex flex-col justify-between space-y-4 hover:border-brand-secondary/40 transition"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue block">
                            {role.category}
                          </span>
                          <h3 className="text-base font-bold text-brand-primary dark:text-dark-text">
                            {role.title}
                          </h3>
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 shrink-0">
                          {role.average_salary_range}
                        </span>
                      </div>

                      <p className="text-xs text-brand-textMuted dark:text-dark-textMuted line-clamp-3 mb-4">
                        {role.description}
                      </p>

                      <div className="space-y-1.5 mb-4">
                        <span className="text-[10px] font-semibold uppercase text-brand-textMuted dark:text-dark-textMuted block">
                          Core Required Skills:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {role.required_skills.slice(0, 5).map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded text-[10px] bg-brand-lightblue/60 dark:bg-dark-bg text-brand-text dark:text-dark-text border border-brand-border dark:border-dark-border"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-brand-border dark:border-dark-border flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => toggleCompare(role.slug)}
                        className={`text-[11px] font-medium px-2 py-1 rounded border transition ${
                          isSelectedForCompare
                            ? 'bg-brand-primary text-white border-brand-primary'
                            : 'text-brand-textMuted hover:text-brand-text border-brand-border dark:border-dark-border'
                        }`}
                      >
                        {isSelectedForCompare ? '✓ In Compare' : '+ Compare'}
                      </button>

                      <Link
                        to={`/careers/${role.slug}`}
                        className="text-brand-secondary dark:text-dark-accentBlue font-semibold hover:underline inline-flex items-center gap-1"
                      >
                        Details <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
