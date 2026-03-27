import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, icon, rightIcon, className = '', ...props }, ref) => {
        return (
            <div className="w-full space-y-1.5">
                {label && (
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">
                        {label}
                    </label>
                )}
                <div className="relative group">
                    {icon && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                            {icon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        className={`
              w-full bg-slate-900 border border-slate-700/50 rounded-lg py-2.5 px-3 
              text-sm text-slate-200 placeholder:text-slate-600 outline-none
              focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 
              transition-all duration-200
              ${icon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
              ${error ? 'border-rose-500/50 focus:border-rose-500/50 focus:ring-rose-500/10' : ''}
              ${className}
            `}
                        {...props}
                    />
                    {rightIcon && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                            {rightIcon}
                        </div>
                    )}
                </div>
                {error && <p className="text-xs text-rose-400 ml-1">{error}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';

export default Input;
