import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function InterviewSetup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    role: "",
    difficulty: "Beginner",
    type: "Technical",
    questions: 5,
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]:
        e.target.name === "questions"
          ? Number(e.target.value)
          : e.target.value,
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.role.trim()) {
    alert("Please enter a job role");
    return;
  }

  try {
    const res = await API.post(
      "/interviews/create",
      formData
    );

    navigate("/interview-room", {
      state: {
        interview: res.data.interview,
      },
    });

  } catch (error) {
    console.error(error);

    alert(
      error.response?.data?.message ||
      "Failed to create interview"
    );
  }
};
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">

      <div className="absolute w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full"></div>

      <div className="w-full max-w-2xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 relative z-10">

        <h1 className="text-4xl font-bold mb-2">
          Create Interview
        </h1>

        <p className="text-slate-400 mb-8">
          Configure your AI interview session
        </p>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          <div>
            <label className="block mb-2 text-slate-300">
              Job Role
            </label>

            <input
              type="text"
              name="role"
              value={formData.role}
              placeholder="Frontend Developer"
              onChange={handleChange}
              required
              className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700 outline-none"
            />
          </div>

          <div>
            <label className="block mb-2 text-slate-300">
              Difficulty
            </label>

            <select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700"
            >
              <option value="Beginner">
                Beginner
              </option>

              <option value="Intermediate">
                Intermediate
              </option>

              <option value="Advanced">
                Advanced
              </option>
            </select>
          </div>

          <div>
            <label className="block mb-2 text-slate-300">
              Interview Type
            </label>

            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700"
            >
              <option value="Technical">
                Technical
              </option>

              <option value="HR">
                HR
              </option>

              <option value="Behavioral">
                Behavioral
              </option>
            </select>
          </div>

          <div>
            <label className="block mb-2 text-slate-300">
              Number of Questions
            </label>

            <input
              type="number"
              name="questions"
              min="1"
              max="20"
              value={formData.questions}
              onChange={handleChange}
              className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 transition py-4 rounded-xl font-semibold"
          >
            Generate Interview
          </button>

        </form>

      </div>

    </div>
  );
}

export default InterviewSetup;