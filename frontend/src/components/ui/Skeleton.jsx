const Skeleton = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-stone-200/60 dark:bg-stone-700/60 ${className}`}
    />
  );
};

export default Skeleton;

