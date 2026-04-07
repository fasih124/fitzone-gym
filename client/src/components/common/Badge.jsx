// Status badge — coloured pill based on appointment status or any label
const variants = {
  confirmed: "bg-success-light text-success",
  pending: "bg-primary-light text-primary",
  cancelled: "bg-error-light text-error",
  completed: "bg-[#E8F5E9] text-[#1B5E20]",
  noshow: "bg-warning-light text-warning",
  active: "bg-success-light text-success",
  inactive: "bg-error-light text-error",
};

const Badge = ({ status, label }) => {
  const style = variants[status?.toLowerCase()] ?? "bg-gray-100 text-gray-600";
  const text = label ?? status;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full 
                      text-xs font-medium capitalize ${style}`}
    >
      {text}
    </span>
  );
};

export default Badge;
