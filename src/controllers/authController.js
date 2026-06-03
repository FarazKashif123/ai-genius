const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { users, refreshTokenWhitelist } = require("../db/mockDB");

// Helper: generate access token
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES }
  );
};

// Helper: generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES }
  );
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if user exists
    const user = users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // 2. Compare password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // 3. Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // 4. Save refresh token to whitelist
    refreshTokenWhitelist.add(refreshToken);

    // 5. Send refresh token as httpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 6. Send access token in response body
    res.status(200).json({
      success: true,
      accessToken,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// POST /api/auth/refresh
exports.refresh = (req, res) => {
  try {
    // 1. Read refresh token from cookie
    const token = req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: "No refresh token found" });
    }

    // 2. Check if token is in whitelist
    if (!refreshTokenWhitelist.has(token)) {
      return res.status(403).json({ success: false, message: "Refresh token is invalid or revoked" });
    }

    // 3. Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Issue new access token
    const newAccessToken = generateAccessToken(decoded);

    res.status(200).json({
      success: true,
      accessToken: newAccessToken,
    });
  } catch (err) {
    return res.status(403).json({ success: false, message: "Refresh token expired or invalid" });
  }
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) refreshTokenWhitelist.delete(token);
  res.clearCookie("refreshToken");
  res.status(200).json({ success: true, message: "Logged out successfully" });
};