const StatCard = ({ label, value, icon: Icon, color = "primary", trend }) => {
  const colors = {
    primary: "bg-primary-light text-primary",
    success: "bg-success-light text-success",
    warning: "bg-warning-light text-warning",
    error: "bg-error-light text-error",
  };

  return (
    <div
      className="bg-white rounded-card shadow-card p-5 flex items-start 
                    justify-between"
    >
      <div>
        <p className="text-sm text-text-secondary mb-1">{label}</p>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
        {trend && <p className="text-xs text-text-secondary mt-1">{trend}</p>}
      </div>
      {Icon && (
        <div
          className={`w-11 h-11 rounded-card flex items-center 
                         justify-center ${colors[color]}`}
        >
          <Icon size={22} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
