import { useLocation } from "react-router-dom";

function InterviewDetails() {

  const location =
    useLocation();

  const interview =
    location.state?.interview;

  if (!interview) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        Interview Not Found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-5xl font-bold mb-8">
          Interview Details
        </h1>

        <div className="bg-white/5 p-8 rounded-3xl border border-white/10">

          <h2 className="text-3xl font-bold mb-4">
            {interview.role}
          </h2>

          <p className="text-slate-400 mb-6">
            {interview.difficulty}
            {" • "}
            {interview.type}
          </p>

          <div className="mb-8">

            <h3 className="text-xl font-bold mb-4">
              Score
            </h3>

            <p className="text-green-400 text-4xl">
              {interview.score || 0}%
            </p>

          </div>

          <div>

            <h3 className="text-xl font-bold mb-4">
              Feedback
            </h3>

            <pre className="whitespace-pre-wrap text-slate-300">
              {interview.feedback ||
                "No feedback available"}
            </pre>

          </div>

        </div>

      </div>

    </div>
  );
}

export default InterviewDetails;