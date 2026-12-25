import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  LoaderCircle,
  Printer,
  RotateCcw,
  Search,
  StickyNote,
} from "lucide-react";
import {
  CourseProvider,
  CourseResource,
  Roadmap,
} from "../types/roadmap";
import {
  computeRoadmapStats,
  exportRoadmapAsMarkdown,
} from "../utils/storage";
import {
  searchYouTubeVideos,
  YouTubeVideo,
} from "../services/youtubeService";

interface RoadmapViewProps {
  roadmap: Roadmap;
  isSaved: boolean;
  onBackToExplore: () => void;
  onToggleSaveRoadmap: (roadmap: Roadmap) => void;
  onToggleCourseComplete: (roadmapId: string, courseId: string) => void;
  onUpdateCourseNote: (roadmapId: string, courseId: string, note: string) => void;
  onToggleDeliverable: (roadmapId: string, deliverableId: string) => void;
  onResetProgress: (roadmapId: string) => void;
  bookmarkedCourseIds: Set<string>;
  onToggleBookmarkCourse: (roadmap: Roadmap, course: CourseResource) => void;
  onCustomizeRoadmap: (title: string) => void;
}

const PROVIDER_FILTERS: ("All" | CourseProvider)[] = [
  "All",
  "YouTube",
  "freeCodeCamp",
  "NPTEL",
  "Official Docs",
];

type CompletionFilter = "all" | "remaining" | "completed";

function formatPublishedDate(value: string): string {
  if (!value) return "Publication date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Publication date unavailable";

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function RoadmapView({
  roadmap,
  isSaved,
  onBackToExplore,
  onToggleSaveRoadmap,
  onToggleCourseComplete,
  onUpdateCourseNote,
  onToggleDeliverable,
  onResetProgress,
  bookmarkedCourseIds,
  onToggleBookmarkCourse,
  onCustomizeRoadmap,
}: RoadmapViewProps) {
  const [providerFilter, setProviderFilter] = useState<"All" | CourseProvider>("All");
  const [statusFilter, setStatusFilter] = useState<CompletionFilter>("all");
  const [collapsedPhases, setCollapsedPhases] = useState<Set<string>>(new Set());
  const [openNoteIds, setOpenNoteIds] = useState<Set<string>>(new Set());
  const [exportFeedback, setExportFeedback] = useState(false);
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>([]);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeError, setYoutubeError] = useState("");
  const [youtubeSearch, setYoutubeSearch] = useState("");
  const [youtubeSort, setYoutubeSort] = useState<"relevant" | "newest" | "oldest">("relevant");

  useEffect(() => {
    const skills = Array.from(
      new Set(
        roadmap.phases.flatMap((phase) => phase.skills ?? [])
          .map((skill) => skill.trim())
          .filter(Boolean)
      )
    );

    const searchQuery = [roadmap.title, ...skills].join(" ").trim();

    if (!searchQuery) {
      setYoutubeVideos([]);
      return;
    }

    let cancelled = false;

    const loadVideos = async () => {
      setYoutubeLoading(true);
      setYoutubeError("");

      try {
        const videos = await searchYouTubeVideos(searchQuery);
        if (!cancelled) setYoutubeVideos(videos);
      } catch {
        if (!cancelled) {
          setYoutubeError(
            "Unable to load YouTube recommendations. Please make sure you are logged in and try again."
          );
        }
      } finally {
        if (!cancelled) setYoutubeLoading(false);
      }
    };

    loadVideos();

    return () => {
      cancelled = true;
    };
  }, [roadmap.id, roadmap.title, roadmap.phases]);


  const filteredYoutubeVideos = useMemo(() => {
    const search = youtubeSearch.trim().toLowerCase();

    const filtered = youtubeVideos.filter((video) =>
      `${video.title} ${video.channelTitle} ${video.description}`
        .toLowerCase()
        .includes(search)
    );

    if (youtubeSort === "relevant") return filtered;

    return [...filtered].sort((a, b) => {
      const dateA = new Date(a.publishedAt).getTime() || 0;
      const dateB = new Date(b.publishedAt).getTime() || 0;
      return youtubeSort === "newest" ? dateB - dateA : dateA - dateB;
    });
  }, [youtubeVideos, youtubeSearch, youtubeSort]);

  const stats = useMemo(() => computeRoadmapStats(roadmap), [roadmap]);

  const togglePhase = (phaseId: string) => {
    setCollapsedPhases((prev) => {
      const next = new Set(prev);
      if (next.has(phaseId)) next.delete(phaseId);
      else next.add(phaseId);
      return next;
    });
  };

  const toggleNoteEditor = (courseId: string) => {
    setOpenNoteIds((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId);
      else next.add(courseId);
      return next;
    });
  };

  const jumpToPhase = (phaseId: string) => {
    setCollapsedPhases((prev) => {
      const next = new Set(prev);
      next.delete(phaseId);
      return next;
    });
    const el = document.getElementById(`phase-section-${phaseId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleExportMarkdown = () => {
    const markdown = exportRoadmapAsMarkdown(roadmap);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${roadmap.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-roadmap.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setExportFeedback(true);
    setTimeout(() => setExportFeedback(false), 2000);
  };

  const getPhaseProgress = (phaseId: string) => {
    const phase = roadmap.phases.find((p) => p.id === phaseId);
    if (!phase) return { done: 0, total: 0, percent: 0 };
    const courseDone = phase.courses.filter((c) => c.completed).length;
    const delivDone = phase.project.deliverables.filter((d) => d.done).length;
    const total = phase.courses.length + phase.project.deliverables.length;
    const done = courseDone + delivDone;
    return {
      done,
      total,
      courseDone,
      courseTotal: phase.courses.length,
      percent: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  };

  return (
    <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
      {/* Back link */}
      <button
        type="button"
        onClick={onBackToExplore}
        className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1D4ED8] transition-colors mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Explore</span>
      </button>

      {/* Roadmap Summary Header */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs font-medium text-[#1D4ED8] mb-2.5">
              <span>{roadmap.category}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-600">
                {roadmap.source === "ai" ? "AI-Generated Roadmap" : "Curated Track"}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight text-balance">
              {roadmap.title}
            </h1>
            <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
              {roadmap.summary}
            </p>

            {/* Unboxed metadata row */}
            <div className="mt-4 flex items-center flex-wrap gap-x-2.5 gap-y-1 text-sm text-slate-500 tabular-nums">
              <span>{roadmap.level}</span>
              <span aria-hidden="true">·</span>
              <span>{roadmap.weeklyHours} hrs/week</span>
              <span aria-hidden="true">·</span>
              <span>{roadmap.totalWeeks} weeks</span>
              <span aria-hidden="true">·</span>
              <span>{stats.totalHours} course hrs</span>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSaveRoadmap(roadmap)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSaved
                  ? "bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]"
                  : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>Save Roadmap</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{exportFeedback ? "Downloaded" : "Export MD"}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Print roadmap"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={() => onCustomizeRoadmap(roadmap.title)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Customize
            </button>
          </div>
        </div>

        {/* Progress Bar Row */}
        <div className="mt-7 pt-6 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5 text-sm">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-slate-700 tabular-nums">
              <span className="font-semibold text-slate-900">
                {stats.percent}% complete
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                {stats.completedCourses} of {stats.totalCourses} courses
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                {stats.doneDeliverables} of {stats.totalDeliverables} project tasks
              </span>
            </div>

            {(stats.completedCourses > 0 || stats.doneDeliverables > 0) && (
              <button
                type="button"
                onClick={() => onResetProgress(roadmap.id)}
                className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700 transition-colors self-start sm:self-auto cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset progress</span>
              </button>
            )}
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
              style={{ width: `${stats.percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* YouTube Recommendations */}
      <section className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              YouTube recommendations
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Tutorials recommended from the skills in your {roadmap.title} roadmap.
            </p>
          </div>
          <span className="text-xs text-slate-500">
            {youtubeVideos.length} videos
          </span>
        </div>

        {youtubeLoading ? (
          <div
            className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-5 text-sm text-slate-600"
            role="status"
            aria-live="polite"
          >
            <LoaderCircle
              className="h-5 w-5 animate-spin text-[#1D4ED8]"
              aria-hidden="true"
            />
            <span>Finding relevant YouTube tutorials...</span>
          </div>
        ) : youtubeError ? (
          <p role="alert" className="mt-5 text-sm text-red-600">
            {youtubeError}
          </p>
        ) : youtubeVideos.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            No videos were found for this roadmap yet.
          </p>
        ) : youtubeVideos.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            No videos were found for this roadmap yet.
          </p>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_190px] gap-3">
              <label className="relative block">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <span className="sr-only">Search YouTube videos</span>
                <input
                  type="search"
                  value={youtubeSearch}
                  onChange={(event) => setYoutubeSearch(event.target.value)}
                  placeholder="Search by video title or channel..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="block">
                <span className="sr-only">Sort YouTube videos</span>
                <select
                  value={youtubeSort}
                  onChange={(event) =>
                    setYoutubeSort(event.target.value as "relevant" | "newest" | "oldest")
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100"
                >
                  <option value="relevant">Default order</option>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </label>
            </div>

            {filteredYoutubeVideos.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">
                No videos match your search. Try another title or channel name.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredYoutubeVideos.map((video) => (
              <article
                key={video.videoId}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <a
                  href={video.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch ${video.title} on YouTube`}
                  className="block"
                >
                  <img
                    src={video.thumbnailUrl}
                    alt=""
                    loading="lazy"
                    className="w-full aspect-video object-cover bg-slate-100"
                  />
                </a>
                <div className="p-4">
                  <h3 className="font-semibold text-sm text-slate-900 leading-snug line-clamp-2">
                    {video.title}
                  </h3>
                  <p className="mt-2 text-xs font-medium text-slate-600">
                    {video.channelTitle || "Unknown channel"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Published {formatPublishedDate(video.publishedAt)}
                  </p>
                  <a
                    href={video.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E3A8A]"
                  >
                    Watch on YouTube
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Visual Horizontal Pathway Overview */}
      <section
        aria-label="Phase pathway overview"
        className="mt-6 overflow-x-auto pb-2"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
          {roadmap.phases.map((phase) => {
            const pStats = getPhaseProgress(phase.id);
            const isComplete = pStats.percent === 100 && pStats.total > 0;
            const isStarted = pStats.done > 0 && !isComplete;
            const statusLabel = isComplete
              ? "Complete"
              : isStarted
                ? "In Progress"
                : "Not Started";

            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => jumpToPhase(phase.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isComplete
                    ? "bg-[#EFF6FF] border-[#93C5FD]"
                    : "bg-white border-slate-200 hover:border-[#93C5FD]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="font-mono font-medium text-[#1D4ED8] tabular-nums">
                    Phase {String(phase.order).padStart(2, "0")}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {phase.durationWeeks} {phase.durationWeeks === 1 ? "wk" : "wks"}
                  </span>
                </div>
                <p className="font-display text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
                  {phase.title}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      isComplete
                        ? "text-[#1D4ED8]"
                        : isStarted
                          ? "text-slate-800"
                          : "text-slate-500"
                    }`}
                  >
                    {isComplete && <Check className="w-3.5 h-3.5" />}
                    {statusLabel}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {pStats.courseDone}/{pStats.courseTotal} courses
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Zone Workspace */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Control Rail */}
        <aside className="no-print lg:col-span-3 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <div>
              <h2 className="text-xs font-semibold text-slate-900 mb-3">
                Filter by source
              </h2>
              <div className="flex flex-col gap-1">
                {PROVIDER_FILTERS.map((provider) => {
                  const active = providerFilter === provider;
                  const count =
                    provider === "All"
                      ? stats.totalCourses
                      : roadmap.phases.reduce(
                          (acc, p) =>
                            acc + p.courses.filter((c) => c.provider === provider).length,
                          0
                        );
                  return (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => setProviderFilter(provider)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                        active
                          ? "bg-[#EFF6FF] text-[#1D4ED8] font-semibold"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <span>{provider}</span>
                      <span className="text-xs tabular-nums opacity-80">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h2 className="text-xs font-semibold text-slate-900 mb-2.5">
                Course status
              </h2>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "remaining", label: "To Do" },
                    { id: "completed", label: "Done" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      statusFilter === item.id
                        ? "bg-white text-[#1D4ED8] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {roadmap.prerequisites.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h2 className="text-xs font-semibold text-slate-900 mb-2">
                  Prerequisites
                </h2>
                <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                  {roadmap.prerequisites.map((req) => (
                    <li key={req}>• {req}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>

        {/* Right Main Phase Stage */}
        <div className="lg:col-span-9 space-y-6">
          {roadmap.phases.map((phase) => {
            const isCollapsed = collapsedPhases.has(phase.id);
            const pStats = getPhaseProgress(phase.id);

            const filteredCourses = phase.courses.filter((course) => {
              const matchesProvider =
                providerFilter === "All" || course.provider === providerFilter;
              const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "completed" && course.completed) ||
                (statusFilter === "remaining" && !course.completed);
              return matchesProvider && matchesStatus;
            });

            return (
              <section
                key={phase.id}
                id={`phase-section-${phase.id}`}
                className="scroll-mt-24 bg-white border border-slate-200 rounded-2xl overflow-hidden"
              >
                {/* Phase Header */}
                <button
                  type="button"
                  onClick={() => togglePhase(phase.id)}
                  className="w-full px-6 py-5 flex items-start justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  aria-expanded={!isCollapsed}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                      <span className="font-mono font-medium text-[#1D4ED8]">
                        {String(phase.order).padStart(2, "0")}.
                      </span>
                      <span>
                        {phase.durationWeeks}{" "}
                        {phase.durationWeeks === 1 ? "week" : "weeks"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {pStats.done}/{pStats.total} tasks completed
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {phase.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                      {phase.objective}
                    </p>
                  </div>
                  <div className="shrink-0 mt-1 text-slate-400">
                    {isCollapsed ? (
                      <ChevronRight className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="border-t border-slate-100">
                    {/* Core Skills line */}
                    {phase.skills.length > 0 && (
                      <div className="px-6 py-3.5 bg-[#F8FAFC] border-b border-slate-100 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800 mr-2">
                          Core skills:
                        </span>
                        <span>{phase.skills.join(" · ")}</span>
                      </div>
                    )}

                    {/* Recommended Courses List */}
                    <div className="divide-y divide-slate-100">
                      {filteredCourses.length === 0 ? (
                        <div className="px-6 py-8 text-sm text-slate-500 text-center">
                          No courses in this phase match the current filters.
                        </div>
                      ) : (
                        filteredCourses.map((course) => {
                          const isBookmarked = bookmarkedCourseIds.has(course.id);
                          const isNoteOpen = openNoteIds.has(course.id);

                          return (
                            <div
                              key={course.id}
                              className={`px-6 py-5 transition-colors ${
                                course.completed ? "bg-[#F8FAFC]/80" : "bg-white"
                              }`}
                            >
                              <div className="flex items-start gap-4">
                                {/* Completion Checkbox */}
                                <button
                                  type="button"
                                  role="checkbox"
                                  aria-checked={course.completed}
                                  aria-label={`Mark ${course.title} as ${
                                    course.completed ? "incomplete" : "completed"
                                  }`}
                                  onClick={() =>
                                    onToggleCourseComplete(roadmap.id, course.id)
                                  }
                                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                    course.completed
                                      ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                                      : "bg-white border-slate-300 hover:border-[#1D4ED8]"
                                  }`}
                                >
                                  {course.completed && (
                                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                                  )}
                                </button>

                                <div className="flex-1 min-w-0">
                                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                    <div>
                                      <h3
                                        className={`font-display text-base font-semibold leading-snug ${
                                          course.completed
                                            ? "text-slate-500 line-through"
                                            : "text-slate-900"
                                        }`}
                                      >
                                        {course.title}
                                      </h3>
                                      <div className="mt-1 flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500 tabular-nums">
                                        <span className="font-semibold text-[#1D4ED8]">
                                          {course.provider}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span>{course.creator}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>{course.format}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>{course.durationHours} hrs</span>
                                        <span aria-hidden="true">·</span>
                                        <span>{course.difficulty}</span>
                                      </div>
                                    </div>

                                    <a
                                      href={course.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] whitespace-nowrap shrink-0 self-start sm:mt-0.5"
                                    >
                                      <span>Open Course</span>
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  </div>

                                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                    {course.description}
                                  </p>

                                  <div className="no-print mt-3 flex items-center gap-4 text-xs">
                                    <button
                                      type="button"
                                      onClick={() => toggleNoteEditor(course.id)}
                                      className="inline-flex items-center gap-1 text-slate-500 hover:text-[#1D4ED8] transition-colors cursor-pointer"
                                    >
                                      <StickyNote className="w-3.5 h-3.5" />
                                      <span>
                                        {course.note?.trim()
                                          ? "Edit Note"
                                          : "Add Note"}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onToggleBookmarkCourse(roadmap, course)
                                      }
                                      className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                        isBookmarked
                                          ? "text-[#1D4ED8] font-medium"
                                          : "text-slate-500 hover:text-[#1D4ED8]"
                                      }`}
                                    >
                                      {isBookmarked ? (
                                        <BookmarkCheck className="w-3.5 h-3.5" />
                                      ) : (
                                        <Bookmark className="w-3.5 h-3.5" />
                                      )}
                                      <span>
                                        {isBookmarked ? "Bookmarked" : "Bookmark"}
                                      </span>
                                    </button>
                                  </div>

                                  {isNoteOpen && (
                                    <div className="no-print mt-3">
                                      <label
                                        htmlFor={`note-${course.id}`}
                                        className="sr-only"
                                      >
                                        Study notes for {course.title}
                                      </label>
                                      <textarea
                                        id={`note-${course.id}`}
                                        rows={2}
                                        value={course.note || ""}
                                        onChange={(e) =>
                                          onUpdateCourseNote(
                                            roadmap.id,
                                            course.id,
                                            e.target.value
                                          )
                                        }
                                        placeholder="Write key takeaways, timestamps, or questions to revisit..."
                                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] resize-y"
                                      />
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Milestone Project */}
                    <div className="px-6 py-5 bg-[#F8FAFC] border-t border-slate-200">
                      <p className="text-xs font-semibold text-[#1D4ED8] mb-1">
                        Milestone Project
                      </p>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {phase.project.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        {phase.project.summary}
                      </p>
                      <div className="mt-4 space-y-2.5">
                        {phase.project.deliverables.map((deliv) => (
                          <button
                            key={deliv.id}
                            type="button"
                            role="checkbox"
                            aria-checked={deliv.done}
                            onClick={() => onToggleDeliverable(roadmap.id, deliv.id)}
                            className="w-full flex items-start gap-3 text-left group cursor-pointer"
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                deliv.done
                                  ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                                  : "bg-white border-slate-300 group-hover:border-[#1D4ED8]"
                              }`}
                            >
                              {deliv.done && (
                                <Check className="w-3 h-3" strokeWidth={2.5} />
                              )}
                            </span>
                            <span
                              className={`text-sm leading-snug ${
                                deliv.done
                                  ? "text-slate-500 line-through"
                                  : "text-slate-700"
                              }`}
                            >
                              {deliv.text}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
