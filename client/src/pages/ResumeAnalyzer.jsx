import { useState } from "react";
import toast from "react-hot-toast";
import { RotateCcw, Plus } from "lucide-react";
import api from "../services/api";

import UploadZone from "../components/resume/UploadZone";
import LoadingState from "../components/resume/LoadingState";
import ScoreRing from "../components/resume/ScoreRing";
import SectionChecklist from "../components/resume/SectionChecklist";
import KeywordPanel from "../components/resume/KeywordPanel";
import FormattingCard from "../components/resume/FormattingCard";
import IssuesCard from "../components/resume/IssuesCard";
import SuggestionsCard from "../components/resume/SuggestionsCard";
import AddEditJobModal from "../components/AddEditJobModal";

const ResumeAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | results
  const [results, setResults] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAnalyze = async () => {
    if (!file) {
      toast.error("Please select a PDF resume first");
      return;
    }

    setStatus("loading");
    const formData = new FormData();
    formData.append("resume", file);
    if (jobDescription.trim()) {
      formData.append("jobDescription", jobDescription.trim());
    }

    try {
      const res = await api.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setResults(res.data);
      setStatus("results");
    } catch (err) {
      setStatus("idle");
      toast.error(err.response?.data?.msg || "Failed to analyze resume");
    }
  };

  const handleReset = () => {
    setFile(null);
    setJobDescription("");
    setResults(null);
    setStatus("idle");
  };

  const handleSaveJobFromAnalysis = async (jobData) => {
    try {
      await api.post("/jobs", jobData);
      toast.success("Application created");
      setIsModalOpen(false);
      window.dispatchEvent(new CustomEvent("job-updated"));
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to create application");
      throw err;
    }
  };

  // Derive accurately from backend response shape
  const sectionsObj = results?.sections || {};
  const sectionTotal = Object.keys(sectionsObj).length || 7;
  const sectionsFound = Object.values(sectionsObj).filter(Boolean).length;
  const keywordMatch = results?.keywordMatch ?? 0;
  const formatting = results?.formatting || {};
  const matchedKeywords = results?.matchedKeywords || [];
  const missingKeywords = results?.missingKeywords || [];

  return (
    <div className="w-full pb-12">
      {status === "idle" && (
        <div className="py-4">
          <UploadZone
            onFileSelect={setFile}
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
            onAnalyze={handleAnalyze}
            file={file}
          />
        </div>
      )}

      {status === "loading" && <LoadingState />}

      {status === "results" && results && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2
                className="font-serif-display text-[30px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] font-normal"
                style={{ color: "var(--text-primary)" }}
              >
                Resume report
              </h2>
              <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                {file?.name || "Uploaded PDF"}
                {jobDescription.trim() ? " · compared against your pasted job description" : ""}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button type="button" onClick={handleReset} className="jt-btn-secondary">
                <RotateCcw size={14} />
                <span>Check another</span>
              </button>
              <button type="button" onClick={() => setIsModalOpen(true)} className="jt-btn-primary">
                <Plus size={15} />
                <span>Log application</span>
              </button>
            </div>
          </div>

          {/* Score summary card */}
          <div
            className="jt-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-5">
              <ScoreRing
                score={results.score}
                grade={results.grade}
                gradeLabel={results.gradeLabel}
              />
            </div>

            <div
              className="lg:col-span-7 grid grid-cols-3 gap-4 pt-5 lg:pt-0 border-t lg:border-t-0 lg:border-l lg:pl-6"
              style={{ borderColor: "var(--border)" }}
            >
              <div>
                <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
                  Keyword match
                </p>
                <p className="mt-1 text-[24px] font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {keywordMatch}%
                </p>
                <p className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                  {matchedKeywords.length} matched
                </p>
              </div>

              <div>
                <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
                  Sections
                </p>
                <p className="mt-1 text-[24px] font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {sectionsFound}
                  <span className="text-[14px] font-normal" style={{ color: "var(--text-muted)" }}>
                    /{sectionTotal}
                  </span>
                </p>
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Standard headings
                </p>
              </div>

              <div>
                <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
                  Word count
                </p>
                <p className="mt-1 text-[24px] font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {formatting.wordCount ?? 0}
                </p>
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {formatting.wordCountLabel || "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Detail Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-6">
              <SectionChecklist sections={sectionsObj} />
              <FormattingCard formatting={formatting} />
            </div>

            <div className="lg:col-span-6 space-y-6">
              <KeywordPanel
                matched={matchedKeywords}
                missing={missingKeywords}
                matchPercent={keywordMatch}
              />
              <IssuesCard issues={results.issues || []} />
              <SuggestionsCard suggestions={results.suggestions || []} />
            </div>
          </div>
        </div>
      )}

      <AddEditJobModal
        key={`resume-add-${isModalOpen ? "open" : "closed"}`}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={
          jobDescription.trim()
            ? {
                notes: `Job description snippet:\n${jobDescription.trim().slice(0, 400)}${
                  jobDescription.trim().length > 400 ? "…" : ""
                }`
              }
            : null
        }
        onSave={handleSaveJobFromAnalysis}
      />
    </div>
  );
};

export default ResumeAnalyzer;
