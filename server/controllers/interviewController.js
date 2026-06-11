const Interview = require("../models/Interview");

const {
  generateQuestions,
} = require("../services/geminiService");

const {
  generateFeedback,
} = require("../services/feedbackService");

const createInterview = async (req, res) => {
  try {
    const {
      role,
      difficulty,
      type,
      questions,
    } = req.body;

    const generatedQuestions =
      await generateQuestions(
        role,
        difficulty,
        type,
        questions
      );

    const questionsArray =
      generatedQuestions
        .split("\n")
        .filter((q) => q.trim());

    const interview =
      await Interview.create({
        role,
        difficulty,
        type,
        questions,
        questionsList:
          questionsArray,
      });

    res.status(201).json({
      success: true,
      interview,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const evaluateInterview = async (
  req,
  res
) => {
  try {
    const {
      interviewId,
      questions,
      answers,
    } = req.body;

    const feedback =
      await generateFeedback(
        questions,
        answers
      );

    const scoreMatch =
      feedback.match(
        /Score:\s*(\d+)/i
      );

    const score = scoreMatch
      ? Number(scoreMatch[1])
      : 0;

    if (interviewId) {
      await Interview.findByIdAndUpdate(
        interviewId,
        {
          answers,
          feedback,
          score,
        }
      );
    }

    res.json({
      success: true,
      feedback,
      score,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

const getInterviews = async (
  req,
  res
) => {
  try {

    const interviews =
      await Interview.find()
        .sort({
          createdAt: -1,
        });

    res.json({
      success: true,
      interviews,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

module.exports = {
  createInterview,
  evaluateInterview,
  getInterviews,
};