import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, label, error, helperText, icon, ...props }, ref) => {
        const inputId = React.useId();

        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium text-gray-700 mb-1.5 ml-1"
                    >
                        {label}
                    </label>
                )}
                <div className="relative">
                    {icon && (
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                            {icon}
                        </div>
                    )}
                    <input
                        type={type}
                        id={inputId}
                        className={cn(
                            'flex h-12 w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-base transition-all duration-200',
                            'placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1BAA59] focus:border-transparent focus:ring-offset-0',
                            'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-50',
                            icon && 'pl-11',
                            error && 'border-red-300 focus:ring-red-200 bg-red-50/30',
                            className
                        )}
                        ref={ref}
                        {...props}
                    />
                </div>
                {error && (
                    <p className="mt-1.5 text-sm text-red-500 ml-1">{error}</p>
                )}
                {helperText && !error && (
                    <p className="mt-1.5 text-sm text-gray-500 ml-1">{helperText}</p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export { Input };
