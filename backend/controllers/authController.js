const jwt = require("jsonwebtoken");
const User = require("../models/User");

const makeToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "7d",
  });

exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: "Phone and password are required" });
    }

    const user = await User.findOne({ phone: String(phone).trim() });

    // Same message for both mistakes, so nobody can guess which phones exist
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Wrong phone or password" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "This account is turned off" });
    }

    res.json({
      token: makeToken(user._id),
      user: { id: user._id, name: user.name, phone: user.phone, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMe = (req, res) => {
  res.json({ user: req.user });
};