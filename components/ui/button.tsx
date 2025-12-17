import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    {
        variants: {
            variant: {
                primary: 'bg-[#1BAA59] text-white hover:bg-[#2E7D32] focus-visible:ring-[#1BAA59]',
                secondary: 'bg-[#F5F7F6] text-[#2B2F2D] hover:bg-[#E8ECEA] border border-[#E8ECEA]',
                success: 'bg-[#22C55E] text-white hover:bg-[#16A34A]',
                danger: 'bg-[#EF4444] text-white hover:bg-[#DC2626]',
                warning: 'bg-[#F59E0B] text-white hover:bg-[#D97706]',
                info: 'bg-[#0EA5E9] text-white hover:bg-[#0284C7]',
                outline: 'border-2 border-[#1BAA59] text-[#1BAA59] hover:bg-[#1BAA59] hover:text-white',
                ghost: 'hover:bg-[#F5F7F6] text-[#2B2F2D]',
            },
            size: {
                sm: 'h-9 px-3 text-xs',
                md: 'h-11 px-5',
                lg: 'h-14 px-8 text-base font-semibold', // Large for guard use
                icon: 'h-10 w-10',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
    loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, loading, children, disabled, ...props }, ref) => {
        return (
            <button
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                disabled={disabled || loading}
                {...props}
            >
                {loading && (
                    <svg
                        className="animate-spin h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                        ></circle>
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                    </svg>
                )}
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
