import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  ClipboardList,
  FileText,
  Loader2,
  Play,
  RotateCcw,
  Sparkles
} from "lucide-react";

import Header from "./components/Header";
import FileUpload from "./components/FileUpload";
import Dashboard from "./components/Dashboard";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

const LOADING_PHASES = [
  {
    title: "Reading resume",
    detail: "Parsing the uploaded PDF and preparing the candidate profile."
  },
  {
    title: "Extracting skills",
    detail: "Identifying role requirements, matched skills, and skill gaps."
  },
  {
    title: "Calculating match",
    detail: "Scoring alignment and shaping the recommended roadmap."
  }
];

const FEATURE_CHIPS = [
  "Skill extraction",
  "Match scoring",
  "Gap analysis",
  "Learning roadmap"
];

const SAMPLE_JOB_DESC = `Position: Full Stack Software Engineer (Python & React Focus)

Job Overview:
We are looking for a high-performing Full Stack Software Engineer to join our core product team. You will be responsible for developing beautiful user interfaces and robust, scalable backend APIs. The ideal candidate enjoys collaborating in a fast-paced environment and solving complex engineering challenges.

Key Responsibilities:
- Build and maintain responsive web interfaces using React, HTML, CSS, and Tailwind CSS.
- Develop, optimize, and scale backend RESTful APIs using Python and FastAPI (or Node.js/Express.js).
- Design and manage relational databases using SQL and PostgreSQL.
- Build, test, and containerize microservices using Docker, Git, and GitHub.
- Deploy and monitor cloud applications in an AWS environment.

Requirements:
- Strong programming fundamentals in Python and JavaScript.
- Practical experience with React.
- Solid understanding of database design, SQL, and ETL processes.
- Familiarity with CI/CD, Docker containerization, and AWS services.
- Exceptional Problem Solving capabilities and strong written/verbal Communication.
- A collaborative mindset with a focus on Teamwork and subtle Leadership characteristics.`;

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState(null);

  const [jobDescription, setJobDescription] = useState("");
  const [jobDescError, setJobDescError] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhaseIndex, setLoadingPhaseIndex] = useState(0);

  const [apiError, setApiError] = useState(null);
  const [results, setResults] = useState(null);

  useEffect(() => {
    let interval;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingPhaseIndex((prev) => (prev + 1) % LOADING_PHASES.length);
      }, 1300);
    } else {
      setLoadingPhaseIndex(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleFileSelection = (file, error) => {
    setSelectedFile(file);
    setFileError(error);
    if (file) setApiError(null);
  };

  const handleLoadSample = () => {
    setJobDescription(SAMPLE_JOB_DESC);
    setJobDescError(null);
    setApiError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !jobDescription.trim()) return;

    setApiError(null);
    setIsLoading(true);

    const formData = new FormData();
    formData.append("resume", selectedFile);
    formData.append("job_description", jobDescription);

    try {
      const response = await axios.post(`${BACKEND_URL}/analyze`, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      setResults(response.data);
    } catch (error) {
      console.error("Analysis request failed:", error);
      const serverErrorMessage =
        error.response?.data?.detail ||
        "Could not connect to the analysis engine. Please ensure your Python backend is running locally on port 8000.";
      setApiError(serverErrorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setFileError(null);
    setJobDescription("");
    setJobDescError(null);
    setResults(null);
    setApiError(null);
  };

  const hasJobDescription = Boolean(jobDescription.trim());
  const hasResume = Boolean(selectedFile);
  const isAnalyzeDisabled = !hasResume || !hasJobDescription;
  const activePhase = LOADING_PHASES[loadingPhaseIndex];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-canvasBg text-textPrimary">
      <div className="pointer-events-none absolute inset-0 bg-app-grid opacity-70" />
      <div className="pointer-events-none absolute left-1/2 top-20 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-primaryBlue/10 blur-3xl" />
      <Header />

      <main className="relative z-10 flex flex-grow items-center justify-center px-4 pb-12 pt-6 sm:px-5">
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.section
              key="loader"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="w-full max-w-lg rounded-2xl border border-panelBorder bg-panelBg/95 p-6 shadow-2xl shadow-black/30"
            >
              <div className="mb-5 flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primaryBlue/25 bg-primaryBlue/10 text-primaryBlue">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-primaryBlue">
                    Analysis in progress
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-textPrimary">
                    {activePhase.title}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-textMuted">
                    {activePhase.detail}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {LOADING_PHASES.map((phase, index) => {
                  const isComplete = index < loadingPhaseIndex;
                  const isActive = index === loadingPhaseIndex;
                  return (
                    <div
                      key={phase.title}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                        isActive
                          ? "border-primaryBlue/35 bg-primaryBlue/10"
                          : isComplete
                            ? "border-successGreen/20 bg-successGreen/5"
                            : "border-zinc-800 bg-zinc-950/35"
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="h-4 w-4 text-successGreen" />
                      ) : isActive ? (
                        <Loader2 className="h-4 w-4 animate-spin text-primaryBlue" />
                      ) : (
                        <Circle className="h-4 w-4 text-textDimmed" />
                      )}
                      <span className="text-sm font-medium text-zinc-200">{phase.title}</span>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {!isLoading && apiError && (
            <motion.section
              key="error-panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="w-full max-w-xl rounded-2xl border border-dangerRed/25 bg-panelBg p-6 shadow-2xl shadow-black/30"
            >
              <div className="mb-5 flex items-start gap-3">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-dangerRed/25 bg-dangerRed/10 text-dangerRed">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-dangerRed">
                    Analysis failed
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-textPrimary">
                    The analyzer could not finish this request.
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-textMuted">
                    Check that the backend service is running, then return to the workspace and try again.
                  </p>
                </div>
              </div>

              <div className="mb-5 rounded-xl border border-dangerRed/15 bg-dangerRed/5 p-4 text-sm leading-6 text-zinc-300">
                {apiError}
              </div>

              <button
                onClick={() => setApiError(null)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-850 px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:border-zinc-600 hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-primaryBlue/35"
              >
                <RotateCcw className="h-4 w-4" />
                Return to workspace
              </button>
            </motion.section>
          )}

          {!isLoading && !apiError && !results && (
            <motion.section
              key="inputs"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mx-auto w-full max-w-6xl"
            >
              <div className="mb-6">
                <div className="mb-3 inline-flex items-center gap-2 rounded-lg border border-primaryBlue/20 bg-primaryBlue/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-blue-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Resume Intelligence Workspace
                </div>
                <div className="max-w-3xl">
                  <h1 className="text-2xl font-semibold tracking-tight text-textPrimary sm:text-3xl">
                    Analyze your resume against a target role
                  </h1>
                  <p className="mt-3 text-sm leading-6 text-textMuted sm:text-base">
                    Upload a resume and compare it with any job description to discover match score,
                    missing skills, and a learning roadmap.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
                <section className="saas-card-interactive flex min-h-[360px] flex-col p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-blue-400/20 bg-blue-400/10 text-blue-300">
                        <ClipboardList className="h-4 w-4" />
                      </div>
                      <div>
                        <label
                          htmlFor="job-desc-input"
                          className="text-sm font-semibold text-textPrimary"
                        >
                          Target job description
                        </label>
                        <p className="mt-1 text-xs leading-5 text-textMuted">
                          Paste responsibilities and requirements from the role you want to compare.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleLoadSample}
                      className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-blue-300 transition hover:border-primaryBlue/45 hover:bg-primaryBlue/10 focus:outline-none focus:ring-2 focus:ring-primaryBlue/30"
                    >
                      Load sample
                    </button>
                  </div>

                  <textarea
                    id="job-desc-input"
                    value={jobDescription}
                    onChange={(e) => {
                      setJobDescription(e.target.value);
                      if (e.target.value.trim()) setJobDescError(null);
                    }}
                    placeholder="Paste the job description here..."
                    className={`min-h-[218px] flex-1 resize-none rounded-xl border bg-zinc-950/80 p-4 text-sm leading-6 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-primaryBlue/70 focus:ring-4 focus:ring-primaryBlue/10 ${
                      jobDescError ? "border-dangerRed/50" : "border-zinc-800"
                    }`}
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-panelBorder pt-3">
                    {jobDescError ? (
                      <div className="flex items-center gap-1.5 text-xs text-dangerRed">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>{jobDescError}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-textMuted">Plain text, copied from any job post.</span>
                    )}
                    <span className="rounded-md border border-zinc-800 bg-zinc-950/70 px-2 py-1 text-[11px] font-medium text-textMuted">
                      {jobDescription.length.toLocaleString()} characters
                    </span>
                  </div>
                </section>

                <section className="saas-card-interactive flex min-h-[360px] flex-col p-5">
                  <div className="mb-4 flex items-start gap-3">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-textPrimary">Resume upload</h2>
                      <p className="mt-1 text-xs leading-5 text-textMuted">
                        Upload a PDF resume so the analyzer can extract and compare candidate skills.
                      </p>
                    </div>
                  </div>
                  <FileUpload
                    selectedFile={selectedFile}
                    error={fileError}
                    onFileSelect={handleFileSelection}
                  />
                </section>
              </div>

              <section className="mt-5 rounded-2xl border border-panelBorder bg-panelBg/95 p-4 shadow-xl shadow-black/20">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-textPrimary">Ready to analyze?</h2>
                    <p className="mt-1 text-sm text-textMuted">
                      {isAnalyzeDisabled
                        ? "Complete both inputs to unlock the resume match analysis."
                        : "Inputs are ready. Run the analyzer to generate match metrics and next steps."}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <StatusCheck checked={hasJobDescription} label="Job description added" />
                      <StatusCheck checked={hasResume} label="Resume uploaded" />
                    </div>
                  </div>

                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzeDisabled}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-primaryBlue/35 ${
                      isAnalyzeDisabled
                        ? "cursor-not-allowed border border-zinc-800 bg-zinc-900 text-zinc-500"
                        : "border border-blue-500/40 bg-primaryBlue text-white shadow-lg shadow-primaryBlue/20 hover:-translate-y-0.5 hover:bg-primaryBlueHover"
                    }`}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Analyze Match
                  </button>
                </div>
              </section>

              <div className="mt-4 flex flex-wrap gap-2">
                {FEATURE_CHIPS.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/55 px-3 py-1.5 text-xs font-medium text-zinc-400"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </motion.section>
          )}

          {!isLoading && !apiError && results && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <Dashboard data={results} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function StatusCheck({ checked, label }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
        checked
          ? "border-successGreen/25 bg-successGreen/10 text-emerald-300"
          : "border-zinc-800 bg-zinc-950/60 text-textMuted"
      }`}
    >
      {checked ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
      {label}
    </span>
  );
}
