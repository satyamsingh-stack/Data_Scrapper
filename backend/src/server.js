require('dotenv').config();

const express = require("express");
const cors = require("cors");
const passport = require('passport');
const leadRoutes = require("./routes/leadRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(passport.initialize());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);

console.log('Satyam\'s AI - Overpass API integration enabled (using file-based storage)');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
