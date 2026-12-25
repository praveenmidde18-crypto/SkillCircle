import { useEffect, useState } from "react";
import { ArrowRight, Loader2, X } from "lucide-react";
import { ExperienceLevel, GenerateRoadmapPayload } from "../types/roadmap";
import { QUICK_ROLE_SUGGESTIONS } from "../data/curatedRoadmaps";

interface GenerateModalProps {
  open: boolean;
  onClose: () => void;
  onGenerate: (payload: GenerateRoadmapPayload) => Promise<boolean>;
  isGenerating: boolean;
  error: string | null;
  onClearError: () => void;
  initialTarget?: string;
}

const LEVELS: ExperienceLevel[] = ["Beginner", "Intermediate", "Advanced"];

export default function GenerateModal({
  open,
  onClose,
  onGenerate,
  isGenerating,
  error,
  onClearError,
  initialTarget = "",
}: GenerateModalProps) {
  const [target, setTarget] = useState(initialTarget);
  const [level, setLevel] = useState<ExperienceLevel>("Beginner");
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [focusAreas, setFocusAreas] = useState("");

  useEffect(() => {
    if (open) {
      setTarget(initialTarget);
    }
  }, [open, initialTarget]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isGenerating) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, isGenerating, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target.trim() || isGenerating) return;
    const success = await onGenerate({
      target: target.trim(),
      level,
      weeklyHours,
      focusAreas: focusAreas.trim() || undefined,
    });
    if (success) {
      onClose();
      setFocusAreas("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="generate-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isGenerating) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-slate-100">
          <div>
            <h2
              id="generate-modal-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              Generate a custom roadmap
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Tailored free courses from YouTube, freeCodeCamp, NPTEL, and official docs.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label
              htmlFor="modal-target"
              className="block text-sm font-medium text-slate-800 mb-2"
            >
              Target job role or technology
            </label>
            <input
              id="modal-target"
              type="text"
              value={target}
              onChange={(e) => {
                setTarget(e.target.value);
                if (error) onClearError();
              }}
              placeholder="e.g., Backend Engineer with Go, Flutter Developer, NLP"
              className="w-full h-11 px-3.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8]"
              autoFocus
              required
            />
            <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
              {QUICK_ROLE_SUGGESTIONS.slice(0, 4).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTarget(s)}
                  className="text-slate-500 hover:text-[#1D4ED8] underline underline-offset-4 decoration-slate-300 hover:decoration-[#1D4ED8] cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-600 mb-2">
                Experience level
              </span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {LEVELS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setLevel(opt)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      level === opt
                        ? "bg-white text-[#1D4ED8] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="modal-hours"
                className="block text-xs font-medium text-slate-600 mb-2"
              >
                Weekly study hours
              </label>
              <select
                id="modal-hours"
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="w-full h-9 px-3 text-xs font-medium bg-slate-100 rounded-lg text-slate-800 focus:bg-white focus:border focus:border-[#1D4ED8] tabular-nums cursor-pointer"
              >
                {[6, 10, 15, 20, 25].map((h) => (
                  <option key={h} value={h}>
                    {h} hours / week
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-focus"
              className="block text-xs font-medium text-slate-600 mb-2"
            >
              Optional focus areas
            </label>
            <input
              id="modal-focus"
              type="text"
              value={focusAreas}
              onChange={(e) => setFocusAreas(e.target.value)}
              placeholder="e.g., Projects for campus placements, system design, testing"
              className="w-full h-10 px-3.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating || !target.trim()}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-blue-300 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <span>Generate Roadmap</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
