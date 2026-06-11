const {
  extractResumeText,
} = require("../services/resumeService");

const {
  GoogleGenerativeAI,
} = require("@google/generative-ai");

const uploadResume = async (
  req,
  res
) => {
  try {

    console.log("FILE:", req.file);

    const resumeText =
      await extractResumeText(
        req.file.path
      );

    console.log(
      "Resume Extracted"
    );

    const genAI =
      new GoogleGenerativeAI(
        process.env.GEMINI_API_KEY
      );

    const prompt = `
Analyze the following resume:

${resumeText}

Return in this format:

Top Skills:
- skill1
- skill2

Suggested Role:
role name

Strengths:
- point1
- point2

Areas To Improve:
- point1
- point2

10 Interview Questions:
1.
2.
3.
4.
5.
6.
7.
8.
9.
10.
`;

    let result;

    try {

      console.log(
        "Trying Gemini 2.5 Flash..."
      );

      const model =
        genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
        });

      result =
        await model.generateContent(
          prompt
        );

      console.log(
        "Gemini 2.5 Success"
      );

    } catch (error) {

      console.log(
        "Gemini 2.5 Failed"
      );

      console.log(
        error.message
      );

      console.log(
        "Switching to Gemini 2.0 Flash..."
      );

      const fallbackModel =
        genAI.getGenerativeModel({
          model: "gemini-2.0-flash",
        });

      result =
        await fallbackModel.generateContent(
          prompt
        );

      console.log(
        "Gemini 2.0 Success"
      );
    }

    const analysis =
      result.response.text();

    let suggestedRole =
      "Software Engineer";

    const roleMatch =
      analysis.match(
        /Suggested Role:\s*(.*)/i
      );

    if (
      roleMatch &&
      roleMatch[1]
    ) {

      suggestedRole =
        roleMatch[1].trim();

    }

    res.json({
      success: true,
      analysis,
      resumeText,
      suggestedRole,
    });

  } catch (error) {

    console.log(
      "RESUME ERROR:"
    );

    console.log(error);

    if (
      error.status === 429
    ) {

      return res.status(429).json({
        success: false,
        message:
          "Gemini quota exceeded. Please try again later.",
      });

    }

    res.status(500).json({
      success: false,
      message:
        error.message,
    });

  }
};

module.exports = {
  uploadResume,
};