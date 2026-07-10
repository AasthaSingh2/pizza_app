const Alert = ({ type = 'info', children }) => {
  const styles = {
    error: 'border-red-200 bg-red-50 text-red-800',
    success: 'border-green-200 bg-green-50 text-green-800',
    info: 'border-stone-200 bg-white/70 text-stone-800',
  };

  if (!children) return null;

  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-sm shadow-sm backdrop-blur ${styles[type]}`}
      role="alert"
      aria-live="polite"
    >
      {children}
    </div>
  );
};

export default Alert;

