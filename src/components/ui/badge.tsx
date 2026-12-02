import * as React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline' | 'sold' | 'available' | 'muted';
}

export function Badge({ className, variant = 'outline', ...props }: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-[#111111] text-white border-[#111111]',
    outline: 'bg-white text-[#111111] border-[#E5E5E5]',
    available: 'bg-white text-[#111111] border-[#111111]',
    sold: 'bg-[#F0F0F0] text-[#737373] border-[#E5E5E5]',
    muted: 'bg-[#F4F4F4] text-[#525252] border-[#E5E5E5]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.03em]',
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
