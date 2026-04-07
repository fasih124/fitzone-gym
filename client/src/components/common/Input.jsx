// Controlled input with inline error message
const Input = ({ label, error, id, className = "", ...props }) => {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full px-3 py-2 text-sm border rounded-input bg-white
                    text-text-primary placeholder:text-text-secondary
                    focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
                    disabled:bg-gray-50 disabled:cursor-not-allowed
                    ${error ? "border-error" : "border-border"}
                    ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
};

export default Input;
