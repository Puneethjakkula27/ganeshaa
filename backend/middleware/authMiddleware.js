const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Only logged-in, active users can pass
exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Please log in" });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Please log in again" });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Please log in again" });
  }
};

// Only certain roles can pass (we use this soon)
exports.allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "You are not allowed to do this" });
  }
  next();
};