const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const restrictTo = require("../middleware/restrictTo");

// All logged-in users
router.get("/free-model", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: `Welcome ${req.user.email}! Here is the Free AI Model response.`,
    model: "GPT-Free-v1",
    role: req.user.role,
  });
});

// Premium_User and Admin only
router.post("/premium-model", protect, restrictTo("Premium_User", "Admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: `Welcome ${req.user.email}! Here is the Premium AI Model response.`,
    model: "GPT-Premium-v4",
    role: req.user.role,
  });
});

// Admin only
router.delete("/purge-cache", protect, restrictTo("Admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: `Cache purged successfully by Admin: ${req.user.email}`,
    role: req.user.role,
  });
});

module.exports = router;