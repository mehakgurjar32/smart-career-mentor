import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, User, FileText, Compass, Sparkles, 
  Layers, BookOpen, Map, Cpu, Settings
} from 'lucide-react';

interface NavItem {
  name: string;
  path: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { name: 'My Profile', path: '/profile', icon: User },
  { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileText },
  { name: 'Career Explorer', path: '/careers', icon: Compass },
  { name: 'Recommendations', path: '/recommendations', icon: Sparkles },
  { name: 'Skill Gap Analysis', path: '/skill-gap', icon: Layers },
  { name: 'Learning Resources', path: '/resources', icon: BookOpen },
  { name: 'My Roadmap', path: '/roadmap', icon: Map },
  { name: 'What-If Simulator', path: '/what-if', icon: Cpu },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-white dark:bg-dark-card border-r border-brand-border dark:border-dark-border flex flex-col shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="p-4 flex-1 space-y-1">
        <div className="text-[11px] font-semibold tracking-wider uppercase text-brand-textMuted dark:text-dark-textMuted px-3 py-2">
          Menu
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-brand-lightblue dark:bg-dark-bg text-brand-primary dark:text-dark-accentBlue font-semibold shadow-subtle'
                    : 'text-brand-text dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-bg/60 text-brand-textMuted dark:text-dark-textMuted hover:text-brand-primary dark:hover:text-dark-text'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Subtle Bottom Help or Status Indicator */}
      <div className="p-4 border-t border-brand-border dark:border-dark-border">
        <div className="p-3 rounded-md bg-brand-bg dark:bg-dark-bg border border-brand-border dark:border-dark-border">
          <div className="text-xs font-medium text-brand-text dark:text-dark-text">Smart Career Mentor</div>
          <div className="text-[11px] text-brand-textMuted dark:text-dark-textMuted mt-0.5">
            AI-guided career navigation & skill diagnostics.
          </div>
        </div>
      </div>
    </aside>
  );
};
