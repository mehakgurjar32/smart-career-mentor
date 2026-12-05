import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-dark-card border-t border-brand-border dark:border-dark-border text-brand-text dark:text-dark-text mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-primary dark:bg-brand-secondary flex items-center justify-center text-white">
                <Compass className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-base text-brand-primary dark:text-dark-text">
                Smart Career Mentor
              </span>
            </div>
            <p className="text-xs text-brand-textMuted dark:text-dark-textMuted leading-relaxed">
              Understand Your Skills. Discover Your Direction. An intelligent career intelligence platform designed for modern tech professionals.
            </p>
          </div>

          {/* Solutions */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-primary dark:text-dark-accentBlue mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-brand-textMuted dark:text-dark-textMuted">
              <li>
                <Link to="/resume-analyzer" className="hover:text-brand-primary dark:hover:text-dark-text transition">
                  Resume Skill Extractor
                </Link>
              </li>
              <li>
                <Link to="/careers" className="hover:text-brand-primary dark:hover:text-dark-text transition">
                  Career Explorer
                </Link>
              </li>
              <li>
                <Link to="/recommendations" className="hover:text-brand-primary dark:hover:text-dark-text transition">
                  Role Recommendation Engine
                </Link>
              </li>
              <li>
                <Link to="/skill-gap" className="hover:text-brand-primary dark:hover:text-dark-text transition">
                  Skill Gap Diagnostics
                </Link>
              </li>
            </ul>
          </div>

          {/* Growth & Roadmap */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-primary dark:text-dark-accentBlue mb-3">
              Growth Tools
            </h4>
            <ul className="space-y-2 text-xs text-brand-textMuted dark:text-dark-textMuted">
              <li>
                <Link to="/roadmap" className="hover:text-brand-primary dark:hover:text-dark-text transition">
                  Personalized Roadmaps
                </Link>
              </li>
              <li>
                <Link to="/resources" className="hover:text-brand-primary dark:hover:text-dark-text transition">
                  Curated Learning Library
                </Link>
              </li>
              <li>
                <Link to="/what-if" className="hover:text-brand-primary dark:hover:text-dark-text transition">
                  What-If Career Simulator
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal / Company */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-primary dark:text-dark-accentBlue mb-3">
              Standards
            </h4>
            <ul className="space-y-2 text-xs text-brand-textMuted dark:text-dark-textMuted">
              <li>Enterprise Security & Privacy</li>
              <li>Deterministic Scoring Engine</li>
              <li>Transparent Alignment Metrics</li>
              <li>No Third-Party Data Reselling</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-brand-border dark:border-dark-border flex flex-col sm:flex-row items-center justify-between text-[11px] text-brand-textMuted dark:text-dark-textMuted">
          <p>© {new Date().getFullYear()} Smart Career Mentor. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Built for career growth and skill discovery.</p>
        </div>
      </div>
    </footer>
  );
};
