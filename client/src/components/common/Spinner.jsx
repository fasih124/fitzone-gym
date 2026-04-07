const Spinner = ({ size = "md", fullPage = false }) => {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  const spinner = (
    <div
      className={`${sizes[size]} border-4 border-border border-t-primary 
                  rounded-full animate-spin`}
    />
  );

  if (fullPage) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return <div className="flex justify-center items-center p-4">{spinner}</div>;
};

export default Spinner;
