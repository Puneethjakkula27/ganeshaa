require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ role: "superadmin" });
  if (existing) {
    console.log("A Super Admin already exists. Nothing changed.");
  } else {
    await User.create({
      name: process.env.SUPERADMIN_NAME,
      phone: process.env.SUPERADMIN_PHONE,
      password: process.env.SUPERADMIN_PASSWORD,
      role: "superadmin",
    });
    console.log("Super Admin created.");
  }

  await mongoose.disconnect();
};

run();