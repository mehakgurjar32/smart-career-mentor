import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionText,
  onAction
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border rounded-lg shadow-subtle">
      <div className="w-12 h-12 rounded-full bg-brand-lightblue dark:bg-dark-bg flex items-center justify-center text-brand-secondary dark:text-dark-accentBlue mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text mb-1">
        {title}
      </h3>
      <p className="text-xs text-brand-textMuted dark:text-dark-textMuted max-w-sm mb-4">
        {description}
      </p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 text-xs font-medium text-white bg-brand-primary dark:bg-brand-secondary hover:opacity-90 rounded-md transition shadow-subtle"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
