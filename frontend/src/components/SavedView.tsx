import { ArrowRight, ExternalLink, Trash2 } from "lucide-react";
import { Roadmap, SavedCourseBookmark } from "../types/roadmap";
import { computeRoadmapStats } from "../utils/storage";

interface SavedViewProps {
  savedRoadmaps: Roadmap[];
  bookmarkedCourses: SavedCourseBookmark[];
  onOpenRoadmap: (roadmap: Roadmap) => void;
  onRemoveRoadmap: (roadmapId: string) => void;
  onRemoveBookmark: (courseId: string) => void;
  onExploreClick: () => void;
  onOpenGenerator: () => void;
}

export default function SavedView({
  savedRoadmaps,
  bookmarkedCourses,
  onOpenRoadmap,
  onRemoveRoadmap,
  onRemoveBookmark,
  onExploreClick,
  onOpenGenerator,
}: SavedViewProps) {
  return (
    <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-14">
      {/* Saved Roadmaps Section */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Saved library
            </h1>
            <p className="mt-2 text-[15px] text-slate-600">
              Your saved career roadmaps and bookmarked free courses stored locally in this browser.
            </p>
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {savedRoadmaps.length} {savedRoadmaps.length === 1 ? "roadmap" : "roadmaps"} ·{" "}
            {bookmarkedCourses.length}{" "}
            {bookmarkedCourses.length === 1 ? "course" : "courses"}
          </p>
        </div>

        <h2 className="font-display text-xl font-bold text-slate-900 mb-5">
          Roadmaps
        </h2>

        {savedRoadmaps.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              No saved roadmaps yet
            </p>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              Save any curated role track or generate a custom roadmap to keep your progress organized here.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={onOpenGenerator}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
              >
                New Roadmap
              </button>
              <button
                type="button"
                onClick={onExploreClick}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Explore Curated Tracks
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedRoadmaps.map((roadmap) => {
              const stats = computeRoadmapStats(roadmap);
              return (
                <article
                  key={roadmap.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col"
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-2">
                    <span className="font-medium text-[#1D4ED8]">
                      {roadmap.category}
                    </span>
                    <span className="text-slate-500">
                      {roadmap.source === "ai" ? "AI-Generated" : "Curated"}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    {roadmap.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                    {roadmap.summary}
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-2 tabular-nums">
                      <span>
                        {stats.completedCourses}/{stats.totalCourses} courses done
                      </span>
                      <span className="font-semibold text-[#1D4ED8]">
                        {stats.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] transition-all duration-200"
                        style={{ width: `${stats.percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenRoadmap(roadmap)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] transition-colors cursor-pointer"
                    >
                      <span>Open Roadmap</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveRoadmap(roadmap.id)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-700 transition-colors cursor-pointer"
                      aria-label={`Remove ${roadmap.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bookmarked Courses Section */}
      <section className="pt-4 border-t border-slate-200">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-5">
          Bookmarked courses
        </h2>

        {bookmarkedCourses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <p className="text-sm text-slate-600">
              No bookmarked courses yet. Click Bookmark on any course inside a roadmap or the Resources directory to save it for quick access.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {bookmarkedCourses.map((entry) => (
              <div
                key={entry.courseId}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center flex-wrap gap-x-2 text-xs text-slate-500 tabular-nums mb-1">
                    <span className="font-semibold text-[#1D4ED8]">
                      {entry.course.provider}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.course.durationHours} hrs</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.roadmapTitle}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {entry.course.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {entry.course.creator} · {entry.course.format}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <a
                    href={entry.course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] whitespace-nowrap"
                  >
                    <span>Open Course</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(entry.courseId)}
                    className="text-xs text-slate-500 hover:text-red-700 transition-colors cursor-pointer"
                    aria-label={`Remove bookmark for ${entry.course.title}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
