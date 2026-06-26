const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Define a consistent uploads folder (backend/uploads)
const uploadDir = path.join(__dirname, "..", "uploads");
// Ensure the folder exists at server start
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("Created uploads directory for Multer at", uploadDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir); // absolute path
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

module.exports = upload;
