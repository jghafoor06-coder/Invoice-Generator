const express = require("express");
const statsController = require("../controllers/statsController");
const authController = require("../controllers/authController");

const router = express.Router();

// Allow all authenticated users to see stats for now, or restrict to admin
router.use(authController.protect);

router.get("/", statsController.getStats);

module.exports = router;
