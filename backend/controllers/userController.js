const User = require("../models/User");

// Super Admin creates a new Admin
exports.createAdmin = async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ message: "Name, phone and password are required" });
    }
    if (!/^\d{10}$/.test(String(phone).trim())) {
      return res.status(400).json({ message: "Phone must be 10 digits" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // The role is fixed here. The request can never choose it.
    const admin = await User.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      password,
      role: "admin",
    });

    res.status(201).json({
      id: admin._id,
      name: admin.name,
      phone: admin.phone,
      role: admin.role,
      isActive: admin.isActive,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This phone number is already used" });
    }
    res.status(500).json({ message: "Server error" });
  }
};

// Super Admin sees all accounts (never the passwords)
exports.listUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Super Admin turns an Admin account on or off
exports.setActive = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be true or false" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "superadmin") {
      return res.status(400).json({ message: "The Super Admin account cannot be turned off" });
    }

    user.isActive = isActive;
    await user.save();

    res.json({ id: user._id, isActive: user.isActive });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};