import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../configs/api";
import ResumePreview from "../Components/ResumePreview";
import {
  ArrowLeft,
  Download,
  Share2,
  Printer,
  Sparkles,
  Lock,
  Loader2,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import { exportResumePdf } from "../utils/pdfExport";
import { dummyResumeData } from "../assets/assets";
import TemplateSelector from "../Components/TemplateSelector";
import ColorPicker from "../Components/ColorPicker";

const Preview = ({ demoMode = false }) => {
  const { resumeId } = useParams();
  const [isLoading, setIsLoading] = useState(!demoMode);
  const [resumeData, setResumeData] = useState(() => (demoMode ? dummyResumeData[0] : null));
  const [isDownloading, setIsDownloading] = useState(false);

  const loadResume = useCallback(async () => {
    if (demoMode) {
      const sample = dummyResumeData[0];
      setResumeData(sample);
      document.title = `${sample.title || "Resume"} | Interactive Demo`;
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const { data } = await api.get(`/api/resume/public/${resumeId}`);
      if (data?.resume) {
        setResumeData(data.resume);
        document.title = `${data.resume.title || "Resume"} | Public View`;
      }
    } catch (error) {
      console.warn("Public resume load error:", error?.response?.data?.message || error.message);
      setResumeData(null);
    } finally {
      setIsLoading(false);
    }
  }, [resumeId, demoMode]);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  useEffect(() => {
    return () => {
      document.title = "Resumify.ai - AI Resume Suite";
    };
  }, []);

  const handleDownload = async () => {
    if (isDownloading) return;
    const resumeElement = document.getElementById("resume-preview");
    if (!resumeElement) {
      toast.error("Preview is not ready");
      return;
    }

    try {
      setIsDownloading(true);
      toast.loading("Preparing PDF...", { id: "pdf-pub" });
      await exportResumePdf({
        element: resumeElement,
        fullName: resumeData.personal_info?.full_name,
      });
      toast.success("Downloaded successfully!", { id: "pdf-pub" });
    } catch (error) {
      console.error(error);
      toast.error("Download failed", { id: "pdf-pub" });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: resumeData?.title || "Resume",
          url: window.location.href,
        });
        return;
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Could not copy the link automatically.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100">
        <Loader2 className="size-10 text-indigo-600 animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-700">Loading resume preview...</p>
      </div>
    );
  }

  if (!resumeData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center">
          <div className="size-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Lock className="size-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Resume is Private or Not Found</h2>
          <p className="text-xs text-slate-500 mt-2 mb-6 leading-relaxed">
            This resume may be set to private by its owner, or the link might be expired. If you are the owner, sign in and toggle it to Public.
          </p>

          <div className="flex flex-col gap-2">
            <Link
              to="/app"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              Sign In to Your Account
            </Link>
            <Link
              to="/"
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/90 pb-16">
      {/* Sticky Action Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3 print:hidden">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition p-1.5 rounded-lg hover:bg-slate-100"
            >
              <ArrowLeft className="size-4" />
              <span className="max-sm:hidden">Home</span>
            </Link>

            <span className="text-slate-300">|</span>

            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">
                {resumeData.personal_info?.full_name || resumeData.title || "Resume"}
              </h1>
              <span className="text-[10px] text-slate-400 font-medium">
                {demoMode ? "Interactive Sample Demo" : "Public Candidate Profile"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {demoMode && (
              <>
                <TemplateSelector
                  selectedTemplate={resumeData.template}
                  onChange={(template) => setResumeData((prev) => ({ ...prev, template }))}
                />
                <ColorPicker
                  selectedColor={resumeData.accent_color}
                  onChange={(accent_color) => setResumeData((prev) => ({ ...prev, accent_color }))}
                />
              </>
            )}
            {!demoMode && (
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl transition cursor-pointer shadow-2xs"
              >
                <Share2 className="size-3.5" />
                <span className="max-sm:hidden">Share</span>
              </button>
            )}

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl transition cursor-pointer shadow-2xs"
            >
              <Printer className="size-3.5" />
              <span className="max-sm:hidden">Print</span>
            </button>

            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              {isDownloading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Download className="size-3.5" />
              )}
              <span>{isDownloading ? "Exporting..." : "Download PDF"}</span>
            </button>

            <Link
              to="/login?state=register"
              className="max-md:hidden flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-2 rounded-xl transition"
            >
              <Sparkles className="size-3.5" />
              Build Your Own Resume
            </Link>
          </div>
        </div>
      </header>

      {/* Main Resume Container */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <ResumePreview
          data={resumeData}
          template={resumeData.template}
          accentColor={resumeData.accent_color}
        />
      </div>
    </div>
  );
};

export default Preview;
