import { cn } from '../../utils/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Input({ label, error, hint, icon, className, ...props }: InputProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-xs font-medium text-slate-700 uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
        <input
          className={cn(
            'w-full px-3 py-2 text-sm border border-slate-200 rounded bg-white text-slate-900',
            'placeholder:text-slate-400',
            'focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400',
            'disabled:bg-slate-50 disabled:text-slate-400',
            icon && 'pl-9',
            error && 'border-red-400 focus:ring-red-400',
            className
          )}
          {...props}
        />
      </div>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, hint, className, ...props }: TextareaProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-xs font-medium text-slate-700 uppercase tracking-wide">
          {label}
        </label>
      )}
      <textarea
        className={cn(
          'w-full px-3 py-2 text-sm border border-slate-200 rounded bg-white text-slate-900',
          'placeholder:text-slate-400 resize-none',
          'focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400',
          error && 'border-red-400',
          className
        )}
        {...props}
      />
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Select({ label, error, options, className, ...props }: SelectProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-xs font-medium text-slate-700 uppercase tracking-wide">
          {label}
        </label>
      )}
      <select
        className={cn(
          'w-full px-3 py-2 text-sm border border-slate-200 rounded bg-white text-slate-900',
          'focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400',
          error && 'border-red-400',
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
