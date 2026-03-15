const express = require("express");
const router = express.Router();
const { extractLeads } = require("../controllers/leadController");
const authenticate = require("../middleware/auth");

// All lead routes require authentication
router.post("/extract", authenticate, extractLeads);

module.exports = router;