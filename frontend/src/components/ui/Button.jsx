const Button = ({
  variant = 'primary',
  className = '',
  children,
  ...props
}) => {
  const variants = {
    primary:
      'bg-[#FF5A1F] text-white hover:bg-[#ff4a12] shadow-sm shadow-[#FF5A1F]/20',
    secondary:
      'bg-white text-[#1A1A1A] border border-[#1a1a1a]/15 hover:bg-white/80',
    ghost:
      'bg-transparent text-[#1A1A1A] hover:bg-stone-100/60 border border-stone-200/60',
    success:
      'bg-[#22C55E] text-white hover:bg-[#1fa34e] shadow-sm shadow-[#22C55E]/20',
    warning:
      'bg-[#F59E0B] text-[#1a1a1a] hover:bg-[#e59309] shadow-sm shadow-[#F59E0B]/20',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-[#FF5A1F]/25 disabled:cursor-not-allowed disabled:opacity-60 ${
        variants[variant]
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;

