const LoadingButton = ({ loading, children, className = 'btn-primary', ...props }) => (
  <button className={className} disabled={loading || props.disabled} {...props}>
    {loading ? 'Please wait...' : children}
  </button>
);

export default LoadingButton;
