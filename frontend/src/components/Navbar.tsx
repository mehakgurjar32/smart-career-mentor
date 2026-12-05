import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Compass, Sun, Moon, Monitor, User as UserIcon, 
  LogOut, LayoutDashboard, Menu, X, ArrowRight
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-dark-card/90 backdrop-blur-md border-b border-brand-border dark:border-dark-border transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-brand-primary dark:bg-brand-secondary flex items-center justify-center text-white shadow-subtle group-hover:bg-brand-secondary transition-colors">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-semibold text-base sm:text-lg tracking-tight text-brand-primary dark:text-dark-text block leading-tight">
                Smart Career Mentor
              </span>
              <span className="text-[10px] text-brand-textMuted dark:text-dark-textMuted tracking-normal hidden sm:block">
                Understand Your Skills. Discover Your Direction.
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link to="/" className="text-brand-text dark:text-dark-text hover:text-brand-secondary transition-colors">
              Home
            </Link>
            <a href="/#how-it-works" className="text-brand-textMuted dark:text-dark-textMuted hover:text-brand-primary dark:hover:text-dark-text transition-colors">
              How It Works
            </a>
            <Link to="/careers" className="text-brand-textMuted dark:text-dark-textMuted hover:text-brand-primary dark:hover:text-dark-text transition-colors">
              Explore Careers
            </Link>
            <a href="/#features" className="text-brand-textMuted dark:text-dark-textMuted hover:text-brand-primary dark:hover:text-dark-text transition-colors">
              Features
            </a>
          </div>

          {/* Right Action Icons & Auth */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Theme Toggle Dropdown */}
            <div className="relative">
              <button
                onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
                className="p-2 rounded-md text-brand-textMuted hover:text-brand-primary dark:text-dark-textMuted dark:hover:text-dark-text hover:bg-brand-lightblue dark:hover:bg-dark-bg transition-colors"
                title={`Theme: ${theme}`}
                aria-label="Toggle theme"
              >
                {resolvedTheme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>

              {themeDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-36 bg-white dark:bg-dark-card rounded-md shadow-card border border-brand-border dark:border-dark-border py-1 z-50"
                  onClick={() => setThemeDropdownOpen(false)}
                >
                  <button
                    onClick={() => setTheme('light')}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs ${theme === 'light' ? 'text-brand-primary font-semibold bg-brand-lightblue dark:bg-dark-bg' : 'text-brand-text dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-bg'}`}
                  >
                    <Sun className="w-3.5 h-3.5" /> Light
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs ${theme === 'dark' ? 'text-brand-primary font-semibold bg-brand-lightblue dark:bg-dark-bg' : 'text-brand-text dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-bg'}`}
                  >
                    <Moon className="w-3.5 h-3.5" /> Dark
                  </button>
                  <button
                    onClick={() => setTheme('system')}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs ${theme === 'system' ? 'text-brand-primary font-semibold bg-brand-lightblue dark:bg-dark-bg' : 'text-brand-text dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-bg'}`}
                  >
                    <Monitor className="w-3.5 h-3.5" /> System
                  </button>
                </div>
              )}
            </div>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-primary dark:text-dark-text bg-brand-lightblue dark:bg-dark-bg rounded-md hover:opacity-90 transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  className="p-1.5 rounded-md text-brand-textMuted dark:text-dark-textMuted hover:text-brand-primary dark:hover:text-dark-text hover:bg-brand-lightblue dark:hover:bg-dark-bg transition"
                  title="My Profile"
                >
                  <UserIcon className="w-4 h-4" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-md text-brand-textMuted dark:text-dark-textMuted hover:text-red-600 transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-medium text-brand-text dark:text-dark-text hover:text-brand-primary dark:hover:text-white transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary dark:hover:bg-brand-primary rounded-md shadow-subtle transition"
                >
                  Get Started
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-brand-textMuted dark:text-dark-textMuted"
            >
              {resolvedTheme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-brand-text dark:text-dark-text focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-brand-border dark:border-dark-border bg-white dark:bg-dark-card px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-medium text-brand-text dark:text-dark-text rounded-md hover:bg-brand-lightblue dark:hover:bg-dark-bg"
          >
            Home
          </Link>
          <a
            href="/#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-medium text-brand-textMuted dark:text-dark-textMuted rounded-md hover:bg-brand-lightblue dark:hover:bg-dark-bg"
          >
            How It Works
          </a>
          <Link
            to="/careers"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-medium text-brand-textMuted dark:text-dark-textMuted rounded-md hover:bg-brand-lightblue dark:hover:bg-dark-bg"
          >
            Explore Careers
          </Link>
          <a
            href="/#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-medium text-brand-textMuted dark:text-dark-textMuted rounded-md hover:bg-brand-lightblue dark:hover:bg-dark-bg"
          >
            Features
          </a>

          <div className="pt-2 border-t border-brand-border dark:border-dark-border">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm font-medium text-brand-primary dark:text-dark-text bg-brand-lightblue dark:bg-dark-bg rounded-md"
                >
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm font-medium text-brand-text dark:text-dark-text rounded-md"
                >
                  My Profile
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-red-600 rounded-md"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-xs font-medium text-brand-text dark:text-dark-text border border-brand-border dark:border-dark-border rounded-md"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-xs font-medium text-white bg-brand-primary dark:bg-brand-secondary rounded-md"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
