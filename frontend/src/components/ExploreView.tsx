import { useState } from "react";
import { ArrowRight, BookOpen, Compass, Loader2, Search } from "lucide-react";
import {
  CURATED_ROADMAPS,
  HERO_IMAGE,
  QUICK_ROLE_SUGGESTIONS,
} from "../data/curatedRoadmaps";
import {
  ExperienceLevel,
  GenerateRoadmapPayload,
  Roadmap,
} from "../types/roadmap";
import { computeRoadmapStats } from "../utils/storage";

interface ExploreViewProps {
  onSelectRoadmap: (roadmap: Roadmap) => void;
  onGenerateRoadmap: (payload: GenerateRoadmapPayload) => Promise<void>;
  isGenerating: boolean;
  generationError: string | null;
  onClearError: () => void;
  getHydratedRoadmap: (roadmap: Roadmap) => Roadmap;
}

const LEVELS: ExperienceLevel[] = ["Beginner", "Intermediate", "Advanced"];
const HOUR_OPTIONS = [6, 10, 15, 20];

function MediaImage({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFF6FF] via-white to-[#DBEAFE] text-[#1E3A8A] p-6 text-center ${className}`}
      >
        <Compass className="w-8 h-8 mb-3 opacity-80" strokeWidth={1.6} />
        <p className="font-display font-semibold text-sm">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function ExploreView({
  onSelectRoadmap,
  onGenerateRoadmap,
  isGenerating,
  generationError,
  onClearError,
  getHydratedRoadmap,
}: ExploreViewProps) {
  const [target, setTarget] = useState("");
  const [level, setLevel] = useState<ExperienceLevel>("Beginner");
  const [weeklyHours, setWeeklyHours] = useState<number>(10);
  const [showFocus, setShowFocus] = useState(false);
  const [focusAreas, setFocusAreas] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target.trim() || isGenerating) return;
    await onGenerateRoadmap({
      target: target.trim(),
      level,
      weeklyHours,
      focusAreas: focusAreas.trim() || undefined,
    });
  };

  const handleSuggestion = (label: string) => {
    setTarget(label);
    if (generationError) onClearError();
  };

  return (
    <main className="max-w-[1200px] mx-auto px-5 sm:px-8">
      {/* Hero Split */}
      <section className="pt-10 sm:pt-14 pb-12 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-[-0.03em] leading-[1.08] text-slate-900 text-balance">
            Chart a clear path to your next tech role.
          </h1>
          <p className="mt-5 text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-xl">
            Enter a target career or technology to build a phased study roadmap curated from free courses across YouTube, freeCodeCamp, NPTEL, and official documentation.
          </p>

          {/* Primary Interactive Generator Card */}
          <form
            onSubmit={handleSubmit}
            className="mt-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div>
              <label
                htmlFor="hero-role-input"
                className="block text-sm font-medium text-slate-800 mb-2"
              >
                Target role or technology
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="hero-role-input"
                  type="text"
                  value={target}
                  onChange={(e) => {
                    setTarget(e.target.value);
                    if (generationError) onClearError();
                  }}
                  placeholder="e.g., Java Spring Boot Developer, Data Analyst, Kubernetes"
                  className="w-full h-12 pl-10 pr-4 text-[15px] bg-[#F8FAFC] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] transition-colors"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="flex-1 min-w-0">
                <span className="block text-xs font-medium text-slate-600 mb-2">
                  Current experience level
                </span>
                <div
                  role="radiogroup"
                  aria-label="Current experience level"
                  className="inline-flex w-full sm:w-auto items-center gap-1 p-1 bg-slate-100 rounded-lg"
                >
                  {LEVELS.map((option) => {
                    const active = level === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setLevel(option)}
                        className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? "bg-white text-[#1D4ED8] shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:w-36 shrink-0">
                <label
                  htmlFor="hero-hours-select"
                  className="block text-xs font-medium text-slate-600 mb-2"
                >
                  Weekly study pace
                </label>
                <select
                  id="hero-hours-select"
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full h-9 px-3 text-xs font-medium bg-slate-100 border border-transparent rounded-lg text-slate-800 focus:bg-white focus:border-[#1D4ED8] tabular-nums cursor-pointer"
                >
                  {HOUR_OPTIONS.map((hrs) => (
                    <option key={hrs} value={hrs}>
                      {hrs} hrs / week
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {showFocus && (
              <div>
                <label
                  htmlFor="hero-focus-input"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  Optional focus areas
                </label>
                <input
                  id="hero-focus-input"
                  type="text"
                  value={focusAreas}
                  onChange={(e) => setFocusAreas(e.target.value)}
                  placeholder="e.g., Interview prep, REST APIs, PostgreSQL, deployment"
                  className="w-full h-10 px-3.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8]"
                />
              </div>
            )}

            {generationError && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
              >
                {generationError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowFocus((prev) => !prev)}
                className="text-xs font-medium text-slate-600 hover:text-[#1D4ED8] transition-colors self-start cursor-pointer"
              >
                {showFocus ? "Hide focus areas" : "+ Add optional focus areas"}
              </button>

              <button
                type="submit"
                disabled={isGenerating || !target.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-blue-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Building Roadmap...</span>
                  </>
                ) : (
                  <>
                    <span>Generate Roadmap</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Clean unboxed quick role prompts */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Try:</span>
            {QUICK_ROLE_SUGGESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleSuggestion(item)}
                className="text-slate-600 hover:text-[#1D4ED8] underline underline-offset-4 decoration-slate-300 hover:decoration-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Right Editorial Image */}
        <div className="lg:col-span-5 flex">
          <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-white relative min-h-[280px] lg:min-h-0">
            <MediaImage
              src={HERO_IMAGE}
              alt="Student planning a software engineering roadmap at a bright desk"
              fallbackTitle="SkillCircle Learning Workspace"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/35 to-transparent p-6">
              <p className="text-xs text-blue-100 font-medium">
                Structured for self-paced students
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-white leading-snug">
                One sequence from first principles to capstone project.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-Column Coverage Strip */}
      <section
        aria-label="Platform highlights"
        className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8 py-8 border-y border-slate-200"
      >
        <div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#1D4ED8] tabular-nums">
            4
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Trusted Free Sources</p>
          <p className="mt-0.5 text-xs text-slate-500">
            YouTube · freeCodeCamp · NPTEL · Docs
          </p>
        </div>
        <div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            6
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Curated Career Tracks</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Plus custom AI-generated roadmaps
          </p>
        </div>
        <div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            100%
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Free Course Access</p>
          <p className="mt-0.5 text-xs text-slate-500">
            No paywalled videos or subscriptions
          </p>
        </div>
        <div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            4 Phases
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Milestone Projects</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Deliverable checklists at every stage
          </p>
        </div>
      </section>

      {/* Popular Career Tracks */}
      <section className="py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Curated role roadmaps
            </h2>
            <p className="mt-2 text-[15px] text-slate-600 max-w-xl">
              Open a ready-made track to explore phased skills, free university lectures, and hands-on build milestones immediately.
            </p>
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {CURATED_ROADMAPS.length} tracks available
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {CURATED_ROADMAPS.map((rawRoadmap) => {
            const hydrated = getHydratedRoadmap(rawRoadmap);
            const stats = computeRoadmapStats(hydrated);

            return (
              <article
                key={rawRoadmap.id}
                className="group bg-white border border-slate-200 hover:border-[#93C5FD] rounded-2xl overflow-hidden flex flex-col transition-colors"
              >
                {rawRoadmap.coverImage ? (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                    <MediaImage
                      src={rawRoadmap.coverImage}
                      alt={`${rawRoadmap.title} visual illustration`}
                      fallbackTitle={rawRoadmap.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <div className="px-6 pt-6 pb-2 flex items-center justify-between border-b border-slate-100 bg-[#F8FAFC]">
                    <span className="text-xs font-medium text-[#1D4ED8]">
                      {rawRoadmap.category}
                    </span>
                    <BookOpen className="w-4 h-4 text-[#2563EB]/70" strokeWidth={1.7} />
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">
                  {rawRoadmap.coverImage && (
                    <p className="text-xs font-medium text-[#1D4ED8] mb-2">
                      {rawRoadmap.category}
                    </p>
                  )}
                  <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    {rawRoadmap.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed flex-1">
                    {rawRoadmap.summary}
                  </p>

                  {/* Unboxed inline metadata */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                    <span>{rawRoadmap.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rawRoadmap.totalWeeks} weeks</span>
                    <span aria-hidden="true">·</span>
                    <span>{stats.totalCourses} courses</span>
                  </div>

                  {stats.percent > 0 && (
                    <div className="mt-3">
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1D4ED8] transition-all duration-200"
                          style={{ width: `${stats.percent}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-[#1D4ED8] font-medium tabular-nums">
                        {stats.percent}% complete
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectRoadmap(rawRoadmap)}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] transition-colors self-start cursor-pointer"
                  >
                    <span>{stats.percent > 0 ? "Continue Roadmap" : "Open Roadmap"}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3-Step Process Rhythm */}
      <section className="py-12 border-t border-slate-200">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 mb-10">
          How SkillCircle works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-2.5">
            <p className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">01.</p>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Select a role or technology
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pick one of the curated tracks above or describe any custom career goal, current level, and weekly time budget.
            </p>
          </div>
          <div className="space-y-2.5">
            <p className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">02.</p>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Follow sequenced free courses
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Study through four progressive phases pairing practical YouTube and freeCodeCamp lessons with NPTEL lectures and official docs.
            </p>
          </div>
          <div className="space-y-2.5">
            <p className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">03.</p>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Track progress and projects
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Check off completed courses, record personal study notes, finish phase deliverables, and export your roadmap as Markdown.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
