const express = require("express");

const router = express.Router();

const {
  createInterview,
  evaluateInterview,
  getInterviews,
} = require("../controllers/interviewController");

router.post(
  "/create",
  createInterview
);

router.post(
  "/evaluate",
  evaluateInterview
);

router.get(
  "/history",
  getInterviews
);

module.exports = router;