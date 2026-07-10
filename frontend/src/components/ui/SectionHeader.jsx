const SectionHeader = ({
  title,
  subtitle,
  align = 'left',
  right,
  className = '',
}) => {
  const alignClass =
    align === 'center' ? 'text-center items-center' : 'items-start';

  return (
    <div
      className={`flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between ${alignClass} ${className}`}
    >
      <div>
        <h2 className="text-xl sm:text-2xl font-black tracking-[-0.02em] text-[#1A1A1A]">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-[#666666] max-w-2xl">{subtitle}</p>
        ) : null}
      </div>
      {right}
    </div>
  );
};

export default SectionHeader;

