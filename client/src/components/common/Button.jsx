import Spinner from "./Spinner";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  secondary:
    "bg-white text-primary border border-primary hover:bg-primary-light",
  danger: "bg-error text-white hover:bg-red-800",
  ghost: "bg-transparent text-text-secondary hover:bg-gray-100",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  className = "",
  ...props
}) => {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 font-medium 
                  rounded-button transition-colors duration-150
                  disabled:opacity-50 disabled:cursor-not-allowed
                  ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading && <Spinner size="sm" />}
      {children}
    </button>
  );
};

export default Button;
