import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const chipVariants = cva(
    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors',
    {
        variants: {
            variant: {
                approved: 'bg-[#1BAA59] text-white',
                pending: 'border border-[#0EA5E9] text-[#0EA5E9] bg-transparent',
                denied: 'border border-[#EF4444] text-[#EF4444] bg-transparent',
                expired: 'border border-[#6C7A73] text-[#6C7A73] bg-transparent',
                active: 'bg-[#22C55E] text-white',
                revoked: 'bg-[#EF4444] text-white',
                success: 'bg-[#22C55E] text-white',
                warning: 'bg-[#F59E0B] text-white',
                danger: 'bg-[#EF4444] text-white',
                info: 'bg-[#0EA5E9] text-white',
                neutral: 'bg-[#F5F7F6] text-[#2B2F2D]',
            },
        },
        defaultVariants: {
            variant: 'neutral',
        },
    }
);

export interface ChipProps
    extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof chipVariants> {
    icon?: React.ReactNode;
}

const Chip = React.forwardRef<HTMLSpanElement, ChipProps>(
    ({ className, variant, icon, children, ...props }, ref) => {
        return (
            <span className={cn(chipVariants({ variant, className }))} ref={ref} {...props}>
                {icon && <span className="inline-flex">{icon}</span>}
                {children}
            </span>
        );
    }
);

Chip.displayName = 'Chip';

export { Chip, chipVariants };
