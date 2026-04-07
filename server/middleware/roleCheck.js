// Called AFTER protect middleware — req.user is already set
// Usage: roleCheck('admin') or roleCheck('admin', 'staff')
const roleCheck = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied — requires role: ${roles.join(" or ")}`,
      });
    }
    next();
  };
};

module.exports = roleCheck;
