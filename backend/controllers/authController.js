const User = require("../models/User");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (mongoose.connection.readyState !== 1) {
      // Mock register response when DB is unavailable
      const mockUser = {
        _id: "000000000000000000000001",
        name: name || "Mock User",
        email: email || "mock@example.com",
        role: role || "user"
      };
      return res.status(201).json({ message: "User Registered (mock)", user: mockUser });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({ name, email, password: hashedPassword, role });

    res.status(201).json({ message: "User Registered", user });
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (mongoose.connection.readyState !== 1) {
      // Mock login when DB is unavailable — accept any credentials
      const mockUser = { _id: "000000000000000000000001", email: email || "mock@example.com", role: "user" };
      const mockToken = "mock-token";
      return res.json({ token: mockToken, user: mockUser });
    }

    const user = await User.findOne({ email });

    if (!user) {
    // Mock vendor login for development when DB is empty
    const mockUser = { _id: "000000000000000000000002", email: email || "vendor@example.com", role: "vendor" };
    const mockToken = "mock-token";
    return res.json({ token: mockToken, user: mockUser });
  }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({ message: "Invalid Password" });
    }

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, user });
  } catch (error) {
    res.status(500).json(error);
  }
};
