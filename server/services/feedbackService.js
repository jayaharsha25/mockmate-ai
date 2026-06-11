const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const generateFeedback = async (
  questions,
  answers
) => {

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const prompt = `
You are an expert technical interviewer.

Questions:
${questions.join("\n")}

Answers:
${answers.join("\n")}

Evaluate the candidate.

Return:

Score: xx/100

Strengths:
- point 1
- point 2

Weaknesses:
- point 1
- point 2

Recommendations:
- point 1
- point 2
`;

  const result =
    await model.generateContent(prompt);

  return result.response.text();
};

module.exports = {
  generateFeedback,
};