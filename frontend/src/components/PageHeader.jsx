const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 className="text-3xl font-black text-ink">{title}</h1>
      {subtitle && <p className="mt-2 max-w-2xl text-sm text-stone-600">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export default PageHeader;
