import { forwardRef } from 'react';

const GlassCard = forwardRef(function GlassCard(
  { className = '', children, as: Comp = 'div', ...props },
  ref
) {
  return (
    <Comp
      ref={ref}
      className={`rounded-[22px] border border-white/35 bg-white/55 shadow-[0_18px_55px_-25px_rgba(17,24,39,0.35)] backdrop-blur-xl ${className}`}
      {...props}
    >
      {children}
    </Comp>
  );
});

export default GlassCard;

