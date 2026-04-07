const EmptyState = ({ icon: Icon, title, message, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {Icon && (
        <div
          className="w-14 h-14 rounded-full bg-primary-light flex items-center 
                        justify-center mb-4"
        >
          <Icon size={28} className="text-primary" />
        </div>
      )}
      <h3 className="text-base font-semibold text-text-primary mb-1">
        {title}
      </h3>
      {message && (
        <p className="text-sm text-text-secondary mb-6 max-w-xs">{message}</p>
      )}
      {action}
    </div>
  );
};

export default EmptyState;
