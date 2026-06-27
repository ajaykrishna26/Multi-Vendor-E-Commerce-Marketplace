const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Authorization token required" });
  }

  // Extract token from header (expects 'Bearer <token>')
  const token = authHeader.split(" ")[1];

  // Development mock token shortcut
  if (token === "mock-token") {
    req.user = { id: "000000000000000000000002", email: "vendor@example.com", role: "vendor" };
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid Token" });
  }
};
