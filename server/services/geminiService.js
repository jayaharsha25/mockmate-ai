const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const generateQuestions = async (
  role,
  difficulty,
  type,
  count
) => {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const prompt = `
Generate ${count} ${difficulty}
${type} interview questions for a
${role} position.

Return only questions.
One question per line.
`;

  const result = await model.generateContent(
    prompt
  );

  return result.response.text();
};

module.exports = {
  generateQuestions,
};