const bcrypt = require("bcryptjs");

// Pre-hashed passwords (hashed at startup)
const users = [
  {
    id: "1",
    email: "admin@aigenius.com",
    password: bcrypt.hashSync("admin123", 10),
    role: "Admin",
  },
  {
    id: "2",
    email: "premium@aigenius.com",
    password: bcrypt.hashSync("premium123", 10),
    role: "Premium_User",
  },
  {
    id: "3",
    email: "free@aigenius.com",
    password: bcrypt.hashSync("free123", 10),
    role: "Free_User",
  },
];

// Whitelist to store valid refresh tokens
const refreshTokenWhitelist = new Set();

module.exports = { users, refreshTokenWhitelist };