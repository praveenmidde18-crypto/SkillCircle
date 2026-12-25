import { ArrowRight, BookOpen, CheckCircle2, Compass, ExternalLink } from "lucide-react";
import { useLocation } from "react-router-dom";
import { CURATED_ROADMAPS } from "../data/curatedRoadmaps";
import { useAuth } from "../context/AuthContext";
import { Roadmap, SavedCourseBookmark } from "../types/roadmap";
import { computeRoadmapStats } from "../utils/storage";

interface StudentDashboardPageProps {
  savedRoadmaps: Roadmap[];
  bookmarkedCourses: SavedCourseBookmark[];
  allRoadmaps: Roadmap[];
  onOpenRoadmap: (roadmap: Roadmap) => void;
  onOpenGenerator: () => void;
  onNavigatePath: (path: string) => void;
}

export default function StudentDashboardPage({
  savedRoadmaps,
  bookmarkedCourses,
  allRoadmaps,
  onOpenRoadmap,
  onOpenGenerator,
  onNavigatePath,
}: StudentDashboardPageProps) {
  const { user } = useAuth();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;

  const totalStats = allRoadmaps.reduce(
    (acc, r) => {
      const s = computeRoadmapStats(r);
      acc.completedCourses += s.completedCourses;
      acc.totalCourses += s.totalCourses;
      acc.doneDeliverables += s.doneDeliverables;
      acc.totalDeliverables += s.totalDeliverables;
      acc.completedHours += s.completedHours;
      return acc;
    },
    {
      completedCourses: 0,
      totalCourses: 0,
      doneDeliverables: 0,
      totalDeliverables: 0,
      completedHours: 0,
    }
  );

  const pendingCourses = Math.max(
    0,
    totalStats.totalCourses - totalStats.completedCourses
  );
  const overallProgress =
    totalStats.totalCourses > 0
      ? Math.round((totalStats.completedCourses / totalStats.totalCourses) * 100)
      : 0;

  const activeTracks =
    savedRoadmaps.length > 0
      ? savedRoadmaps
      : allRoadmaps.filter((r) => computeRoadmapStats(r).percent > 0);

  const recommendedTracks = allRoadmaps
    .filter((r) => CURATED_ROADMAPS.some((c) => c.id === r.id))
    .slice(0, 3);

  // Show completed courses from the current roadmap data.
  // No completion timestamps are available here, so this is not presented
  // as a time-ordered activity feed.
  const completedCourseActivity = allRoadmaps.flatMap((roadmap) =>
    roadmap.phases.flatMap((phase) =>
      phase.courses
        .filter((course) => course.completed)
        .map((course) => ({
          courseId: course.id,
          courseTitle: course.title,
          roadmapTitle: roadmap.title,
          provider: course.provider,
        }))
    )
  ).slice(0, 5);

  const displayName = user?.fullName?.split(" ")[0] || "Student";

  return (
    <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-12">
      {notice && (
        <div
          role="status"
          className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 text-sm text-[#1E3A8A]"
        >
          {notice}
        </div>
      )}

      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-2">
            Student Dashboard
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Welcome back, {displayName}
          </h1>
          <div className="mt-2.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600">
            {user?.collegeName && <span>{user.collegeName}</span>}
            {user?.collegeName && user?.educationLevel && (
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
            )}
            {user?.educationLevel && <span>{user.educationLevel}</span>}
            {user?.educationLevel && user?.currentYearOfStudy && (
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
            )}
            {user?.currentYearOfStudy && <span>{user.currentYearOfStudy}</span>}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigatePath("/resources")}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Browse Courses
          </button>
          <button
            type="button"
            onClick={onOpenGenerator}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            New Roadmap
          </button>
        </div>
      </section>

      {/* Progress Summary Strip */}
      <section
        aria-label="Study progress summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8"
      >
        <div>
          <p className="font-display text-3xl font-bold text-[#1D4ED8] tabular-nums">
            {savedRoadmaps.length}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Saved Roadmaps</p>
          <p className="mt-0.5 text-xs text-slate-500">Tracked in your library</p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {totalStats.completedCourses}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Courses Completed</p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {totalStats.completedHours} study hours finished
          </p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {totalStats.doneDeliverables}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Project Tasks Done</p>
          <p className="mt-0.5 text-xs text-slate-500">Milestone deliverables</p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {bookmarkedCourses.length}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Bookmarked Courses</p>
          <p className="mt-0.5 text-xs text-slate-500">Saved for quick review</p>
        </div>
      </section>

      {/* Overall Learning Progress */}
      <section
        aria-label="Overall learning progress"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">
              Learning overview
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              Your overall progress
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Progress across the roadmaps available in your learning space.
            </p>
          </div>
          <p className="font-display text-3xl font-bold tabular-nums text-[#1D4ED8]">
            {overallProgress}%
          </p>
        </div>

        <div
          className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label="Overall course completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={overallProgress}
        >
          <div
            className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-2xl font-bold tabular-nums text-slate-900">
              {totalStats.completedCourses}
            </p>
            <p className="mt-1 text-xs text-slate-600">Courses completed</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-2xl font-bold tabular-nums text-slate-900">
              {pendingCourses}
            </p>
            <p className="mt-1 text-xs text-slate-600">Courses remaining</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-2xl font-bold tabular-nums text-slate-900">
              {totalStats.doneDeliverables}/{totalStats.totalDeliverables}
            </p>
            <p className="mt-1 text-xs text-slate-600">Project tasks completed</p>
          </div>
        </div>
      </section>

      {/* Active / Saved Roadmaps */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Your active roadmaps
          </h2>
          <button
            type="button"
            onClick={() => onNavigatePath("/saved")}
            className="text-sm font-medium text-[#1D4ED8] hover:text-[#1E3A8A] cursor-pointer"
          >
            View Saved Library
          </button>
        </div>

        {activeTracks.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Start your first learning track
                </h3>
                <p className="mt-1 text-sm text-slate-600 max-w-lg">
                  Generate a custom AI roadmap or open one of the curated tracks below to begin checking off free courses and milestone projects.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenGenerator}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
            >
              Generate Roadmap
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeTracks.map((roadmap) => {
              const stats = computeRoadmapStats(roadmap);
              return (
                <article
                  key={roadmap.id}
                  className="bg-white border border-slate-200 hover:border-[#93C5FD] rounded-2xl p-6 flex flex-col transition-colors"
                >
                  <p className="text-xs font-medium text-[#1D4ED8] mb-2">
                    {roadmap.category}
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    {roadmap.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                    {roadmap.summary}
                  </p>
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-2 tabular-nums">
                      <span>
                        {stats.completedCourses}/{stats.totalCourses} courses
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
                  <button
                    type="button"
                    onClick={() => onOpenRoadmap(roadmap)}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] self-start cursor-pointer"
                  >
                    <span>Continue Roadmap</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Learning Activity */}
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Learning activity
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Courses you have marked as completed across your roadmaps.
          </p>
        </div>

        {completedCourseActivity.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-600">
              You have not completed any courses yet. Complete a course in one
              of your roadmaps and it will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {completedCourseActivity.map((activity) => (
              <div
                key={`${activity.courseId}-${activity.roadmapTitle}`}
                className="flex items-start gap-3 px-5 py-4"
              >
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {activity.courseTitle}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {activity.provider} · {activity.roadmapTitle}
                  </p>
                </div>
                <span className="ml-auto shrink-0 text-xs font-medium text-emerald-700">
                  Completed
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recommended Tracks */}
      <section className="space-y-5 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Recommended tracks
          </h2>
          <button
            type="button"
            onClick={() => onNavigatePath("/")}
            className="text-sm font-medium text-[#1D4ED8] hover:text-[#1E3A8A] cursor-pointer"
          >
            Explore All Tracks
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendedTracks.map((roadmap) => {
            const stats = computeRoadmapStats(roadmap);
            return (
              <article
                key={roadmap.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-medium text-[#1D4ED8]">
                    {roadmap.category}
                  </span>
                  <BookOpen className="w-4 h-4 text-slate-400" />
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {roadmap.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                  {roadmap.level} · {roadmap.totalWeeks} weeks · {stats.totalCourses}{" "}
                  courses
                </p>
                <button
                  type="button"
                  onClick={() => onOpenRoadmap(roadmap)}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] self-start cursor-pointer"
                >
                  <span>Open Roadmap</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bookmarked Quick List */}
      {bookmarkedCourses.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Recently bookmarked courses
          </h2>
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {bookmarkedCourses.slice(0, 4).map((entry) => (
              <div
                key={entry.courseId}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-slate-900 truncate">
                    {entry.course.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {entry.course.provider} · {entry.course.durationHours} hrs ·{" "}
                    {entry.roadmapTitle}
                  </p>
                </div>
                <a
                  href={entry.course.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] whitespace-nowrap shrink-0"
                >
                  <span>Open Course</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
