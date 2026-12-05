import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  FileText, Sparkles, Layers, Map, ArrowRight, 
  CheckCircle, Clock, Upload, Compass, TrendingUp
} from 'lucide-react';
import { api } from '../services/api';
import { ScoreBadge } from '../components/ScoreBadge';
import { EmptyState } from '../components/EmptyState';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboardOverview()
      .then((res) => {
        setData(res);
      })
      .catch((err) => {
        console.error('Failed to load dashboard overview', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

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

  const chartData = data?.recommended_roles?.map((r: any) => ({
    name: r.role_title.length > 14 ? r.role_title.substring(0, 12) + '...' : r.role_title,
    score: r.alignment_score
  })) || [];

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Greeting Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-brand-border dark:border-dark-border">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text">
                Welcome, {data?.user_name || 'Professional'}
              </h1>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                Here is your current skill diagnostics, role alignment overview, and roadmap progress.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/resume-analyzer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary rounded-md shadow-subtle transition"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Resume
              </Link>
              <Link
                to="/what-if"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-text dark:text-dark-text bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg rounded-md transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-secondary dark:text-dark-accentBlue" />
                What-If Simulator
              </Link>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Profile Completion */}
            <div className="p-4 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-brand-textMuted dark:text-dark-textMuted font-medium">Profile Completion</span>
                <span className="font-bold text-brand-primary dark:text-dark-accentBlue">{data?.profile_completion || 25}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-dark-bg rounded-full h-2">
                <div 
                  className="bg-brand-primary dark:bg-dark-accentBlue h-2 rounded-full transition-all"
                  style={{ width: `${data?.profile_completion || 25}%` }}
                ></div>
              </div>
              <Link to="/profile" className="text-[11px] text-brand-secondary dark:text-dark-accentBlue hover:underline block pt-0.5">
                Complete profile details →
              </Link>
            </div>

            {/* 2. Top Career Alignment */}
            <div className="p-4 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-brand-textMuted dark:text-dark-textMuted font-medium">Top Match</span>
                {data?.top_career_match && <ScoreBadge score={data.top_career_match.alignment_score} size="sm" />}
              </div>
              <div className="text-sm font-bold text-brand-text dark:text-dark-text truncate">
                {data?.top_career_match?.title || 'None Calculated'}
              </div>
              <Link to="/recommendations" className="text-[11px] text-brand-secondary dark:text-dark-accentBlue hover:underline block pt-1">
                View all role rankings →
              </Link>
            </div>

            {/* 3. Verified Skills */}
            <div className="p-4 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle space-y-1">
              <div className="text-xs text-brand-textMuted dark:text-dark-textMuted font-medium">
                Verified Skills
              </div>
              <div className="text-xl font-bold text-brand-primary dark:text-dark-text">
                {data?.total_skills || 0}
              </div>
              <Link to="/profile" className="text-[11px] text-brand-secondary dark:text-dark-accentBlue hover:underline block pt-1">
                Manage your skill catalog →
              </Link>
            </div>

            {/* 4. Active Roadmap Progress */}
            <div className="p-4 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-brand-textMuted dark:text-dark-textMuted font-medium">Roadmap Status</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {Math.round(data?.roadmap_progress?.completion_percentage || 0)}%
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-dark-bg rounded-full h-2">
                <div 
                  className="bg-emerald-600 dark:bg-emerald-500 h-2 rounded-full transition-all"
                  style={{ width: `${data?.roadmap_progress?.completion_percentage || 0}%` }}
                ></div>
              </div>
              <Link to="/roadmap" className="text-[11px] text-brand-secondary dark:text-dark-accentBlue hover:underline block pt-0.5">
                Resume learning tasks →
              </Link>
            </div>
          </div>

          {/* Main 2-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left 8 Cols: Career Alignment Analysis & Recommendations */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Role Alignment Chart Card */}
              <div className="p-5 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-brand-border dark:border-dark-border">
                  <div>
                    <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
                      Role Alignment Distribution
                    </h3>
                    <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                      Comparative alignment score across high-growth roles based on your verified skills.
                    </p>
                  </div>
                  <Link to="/recommendations" className="text-xs text-brand-secondary dark:text-dark-accentBlue hover:underline">
                    Detailed Report
                  </Link>
                </div>

                <div className="h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Tooltip 
                        contentStyle={{ fontSize: '11px', borderRadius: '6px', border: '1px solid #E3E8ED' }}
                        formatter={(value: any) => [`${value}%`, 'Alignment Score']}
                      />
                      <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry: any, index: number) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.score >= 70 ? '#173A59' : entry.score >= 40 ? '#426B8C' : '#94A3B8'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recommended Career Roles Grid */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">
                    Top Career Matches
                  </h3>
                  <Link to="/recommendations" className="text-xs text-brand-secondary dark:text-dark-accentBlue hover:underline">
                    View all 9 paths →
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data?.recommended_roles?.slice(0, 4).map((role: any) => (
                    <div 
                      key={role.role_id}
                      className="p-4 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <h4 className="text-sm font-semibold text-brand-text dark:text-dark-text">
                            {role.role_title}
                          </h4>
                          <ScoreBadge score={role.alignment_score} size="sm" />
                        </div>
                        <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted mb-3 line-clamp-2">
                          {role.score_explanation}
                        </p>
                        <div className="space-y-1 mb-4 text-[11px]">
                          <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                            Matched: {role.matched_skills.slice(0, 3).join(', ') || 'None yet'}
                          </div>
                          <div className="text-rose-700 dark:text-rose-400 font-medium">
                            Missing: {role.missing_skills.slice(0, 3).join(', ') || 'Fully covered'}
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-brand-border dark:border-dark-border flex justify-between items-center text-xs">
                        <Link 
                          to={`/skill-gap?role_slug=${role.role_slug}`}
                          className="text-brand-secondary dark:text-dark-accentBlue font-medium hover:underline inline-flex items-center gap-1"
                        >
                          Skill Gaps <ArrowRight className="w-3 h-3" />
                        </Link>
                        <Link 
                          to={`/roadmap?role_slug=${role.role_slug}`}
                          className="text-brand-text dark:text-dark-text font-medium hover:underline"
                        >
                          Roadmap
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right 4 Cols: Verified Skills, Resume Status, Activity */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Resume Status Card */}
              <div className="p-4 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                    Resume Status
                  </h4>
                  <FileText className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
                </div>

                {data?.has_resume ? (
                  <div className="space-y-2">
                    <div className="p-2.5 rounded bg-brand-lightblue/50 dark:bg-dark-bg border border-brand-border dark:border-dark-border flex items-center gap-2 text-xs">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-medium truncate">{data.latest_resume_name}</span>
                    </div>
                    <Link
                      to="/resume-analyzer"
                      className="text-xs font-medium text-brand-secondary dark:text-dark-accentBlue hover:underline block"
                    >
                      Re-parse or upload new version →
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-3 space-y-2">
                    <p className="text-xs text-brand-textMuted dark:text-dark-textMuted">
                      No resume uploaded yet. Parse your PDF or DOCX to auto-populate your skills.
                    </p>
                    <Link
                      to="/resume-analyzer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-brand-primary dark:bg-brand-secondary rounded-md shadow-subtle"
                    >
                      <Upload className="w-3 h-3" /> Upload Resume
                    </Link>
                  </div>
                )}
              </div>

              {/* Current Skills Cloud Card */}
              <div className="p-4 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                    Active Skills ({data?.skills?.length || 0})
                  </h4>
                  <Link to="/profile" className="text-[11px] text-brand-secondary dark:text-dark-accentBlue hover:underline">
                    Edit
                  </Link>
                </div>

                {data?.skills && data.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {data.skills.map((s: string) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded text-[11px] bg-brand-lightblue dark:bg-dark-bg text-brand-text dark:text-dark-text border border-brand-border dark:border-dark-border"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-brand-textMuted dark:text-dark-textMuted">
                    No skills added yet. Add manual skills or upload a resume.
                  </p>
                )}
              </div>

              {/* Recent Activity Timeline */}
              <div className="p-4 bg-white dark:bg-dark-card rounded-lg border border-brand-border dark:border-dark-border shadow-subtle space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-textMuted dark:text-dark-textMuted">
                  Recent Activity
                </h4>

                {data?.recent_activity && data.recent_activity.length > 0 ? (
                  <div className="space-y-3 text-xs">
                    {data.recent_activity.map((act: any, idx: number) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <Clock className="w-3.5 h-3.5 text-brand-textMuted dark:text-dark-textMuted shrink-0 mt-0.5" />
                        <div>
                          <div className="text-brand-text dark:text-dark-text font-medium">{act.title}</div>
                          <div className="text-[10px] text-brand-textMuted dark:text-dark-textMuted">
                            {new Date(act.time).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-brand-textMuted dark:text-dark-textMuted">
                    Your recent milestones will appear here as you interact with the platform.
                  </p>
                )}
              </div>

            </div>

          </div>
        </main>
      </div>
    </div>
  );
};
