const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();

// =======================================
// SECURITY + MIDDLEWARE
// =======================================
app.use(helmet());

// ✅ FIXED CORS
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

// =======================================
// ENSURE UPLOADS DIRECTORY EXISTS
// =======================================
const uploadsDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// =======================================
// STATIC UPLOADS FOLDER
// =======================================
app.use("/uploads", express.static(uploadsDir));

// =======================================
// ROUTES
// =======================================
console.log("✅ Loading routes...");

app.use("/api/auth", require("./routes/auth"));
app.use("/api/resources", require("./routes/resources"));
app.use("/api/comments", require("./routes/comments"));
app.use("/api/ratings", require("./routes/ratings"));
app.use("/api/bookmarks", require("./routes/bookmarks"));
app.use("/api/admin", require("./routes/admin"));

console.log("✅ Resources routes loaded");

// =======================================
// HEALTH ROUTE
// =======================================
app.get("/", (req, res) => {
  res.send("E-Library API running");
});

// =======================================
// START SERVER
// =======================================
const start = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected ✅");

    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server listening on ${port}`));
  } catch (err) {
    console.error("MongoDB connection failed ❌", err);
    process.exit(1);
  }
};

start();