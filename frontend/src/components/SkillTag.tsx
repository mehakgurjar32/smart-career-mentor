import React from 'react';
import { X, Check } from 'lucide-react';

interface SkillTagProps {
  name: string;
  proficiency?: string;
  isMatched?: boolean;
  isMissing?: boolean;
  onRemove?: () => void;
  onClick?: () => void;
}

export const SkillTag: React.FC<SkillTagProps> = ({
  name,
  proficiency,
  isMatched,
  isMissing,
  onRemove,
  onClick
}) => {
  let style = 'bg-brand-lightblue dark:bg-dark-bg text-brand-text dark:text-dark-text border-brand-border dark:border-dark-border';

  if (isMatched) {
    style = 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50';
  } else if (isMissing) {
    style = 'bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/50';
  }

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border font-medium transition-all ${style} ${
        onClick ? 'cursor-pointer hover:opacity-80' : ''
      }`}
    >
      {isMatched && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
      <span>{name}</span>
      {proficiency && (
        <span className="text-[10px] opacity-70 border-l border-current/20 pl-1.5 ml-0.5">
          {proficiency}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 p-0.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition"
          title={`Remove ${name}`}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};
