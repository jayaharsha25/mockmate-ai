const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      required: true,
    },

    questions: {
      type: Number,
      required: true,
    },

    questionsList: {
      type: [String],
      default: [],
    },

    answers: {
      type: [String],
      default: [],
    },

    feedback: {
      type: String,
      default: "",
    },

    score: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Interview",
  interviewSchema
);