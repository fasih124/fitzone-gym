const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    // 1 — check Authorization header exists and starts with 'Bearer'
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    // 2 — extract token from 'Bearer eyJhbGc...'
    const token = authHeader.split(" ")[1];

    // 3 — verify token signature and expiry
    // throws JsonWebTokenError if invalid
    // throws TokenExpiredError if past expiry date

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded = { id: '64a1...', role: 'customer', iat: 1234, exp: 51678 }

    // 4 — fetch the actual user from database
    // This confirms the user still exists and is still active
    // .select('-password') excludes the password hash from the result
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: "Account has been deactivated" });
    }

    // 5 — attach user to request object
    // Every subsequent middleware and controller can access req.user
    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Token expired — please login again" });
    }
    next(error);
  }
};

module.exports = protect;
