import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./ResumeMatcher.css";


export default function ResumeMatcher() {
  
  const navigate = useNavigate();


  const [resume, setResume] = useState(null);
  const [jdText, setJdText] = useState("");
  const [error, setError] = useState("");

  // Change initial state to null
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
      e.preventDefault();
      setError("");
      setResult(null);

      if (!resume || !jdText) {
          setError("Resume and Job Description are required");
          return;
      }

      setLoading(true);
      const formData = new FormData();
      formData.append("resume", resume);
      formData.append("jd_text", jdText);

      try {
          const res = await api.post(
              "/matching/",
              formData,
              { withCredentials: true }
          );

          const data = res.data;

          // Safely extract with fallbacks
          const matchingResult = data?.matching_result;

          if (matchingResult) {
              setResult({
                matched_skills: Array.isArray(matchingResult.matched_skills)
                    ? matchingResult.matched_skills : [],
                missing_skills: Array.isArray(matchingResult.missing_skills)
                    ? matchingResult.missing_skills : [],
                score: typeof matchingResult.score === "number"
                    ? matchingResult.score : 0,
                insight: matchingResult.insight || null,  // ✅ add this line
            });
          } else {
              setError(data?.error || "No result returned from server.");
          }

      } catch (err) {
          console.error("Analysis Error:", err);

          if (err.response?.status === 503) {
              setError("AI service is waking up — please wait 20 seconds and try again.");
          } else if (err.response?.status === 404) {
              setError("API endpoint not found. Check your backend URL.");
          } else {
              setError("Failed to analyze resume. Please try again.");
          }
      } finally {
          setLoading(false);
      }
  };
  return (
    <>
      <div className="matcher-root">
        <div className="matcher-container">

          <div className="matcher-header">
            <h1>Resume–JD <span>Matcher</span></h1>
            <p>Compare your resume with job descriptions instantly</p>
          </div>

          <div className="matcher-card">
            <form onSubmit={handleSubmit}>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResume(e.target.files[0])}
              />
              <textarea
                rows="8"
                placeholder="Paste job description..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
              />
              {/* ✅ Only ONE button, inside the form */}
              <button type="submit" className="matcher-btn" disabled={loading}>
                {loading ? "Analyzing..." : "Analyze"}
              </button>
            </form>
            {error && <p className="matcher-error">{error}</p>}
          </div>

          {/* ✅ Everything inside ONE result check */}
          {result && (
            <div className="matcher-result">
              <div className="matcher-score">
                Match Score: <span>{Math.round(result.score * 100)}%</span>
              </div>

              <div className="result-grid">
                <div className="result-block">
                  <h4>Matched Skills</h4>
                  <ul>
                    {result.matched_skills?.length > 0
                      ? result.matched_skills.map((skill, i) => (
                          <li key={i}>{skill}</li>
                        ))
                      : <li>No skills matched</li>
                    }
                  </ul>
                </div>

                <div className="result-block">
                  <h4>Missing Skills</h4>
                  <ul>
                    {result.missing_skills?.length > 0
                      ? result.missing_skills.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))
                      : <li>No missing skills</li>
                    }
                  </ul>
                </div>
              </div>

              {/* ✅ insight inside result check — no crash */}
              {result.insight && (
                <div className="matcher-insight">
                  <h4>AI Insights</h4>
                  <p>{result.insight}</p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </>
  );
}