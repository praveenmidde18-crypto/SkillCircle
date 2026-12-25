
import { useMemo, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Search,
  X,
} from "lucide-react";

import {
  CourseProvider,
  CourseResource,
  ExperienceLevel,
  Roadmap,
} from "../types/roadmap";

interface ResourcesViewProps {
  allRoadmaps: Roadmap[];
  bookmarkedCourseIds: Set<string>;
  onToggleBookmark: (roadmap: Roadmap, course: CourseResource) => void;
  onOpenRoadmap: (roadmap: Roadmap) => void;
}

const PROVIDERS: ("All" | CourseProvider)[] = [
  "All",
  "YouTube",
  "freeCodeCamp",
  "NPTEL",
  "Official Docs",
];

const LEVELS: ("All" | ExperienceLevel)[] = [
  "All",
  "Beginner",
  "Intermediate",
  "Advanced",
];

interface AggregatedCourse {
  course: CourseResource;
  roadmap: Roadmap;
  phaseTitle: string;
}

export default function ResourcesView({
  allRoadmaps,
  bookmarkedCourseIds,
  onToggleBookmark,
  onOpenRoadmap,
}: ResourcesViewProps) {
  const [query, setQuery] = useState("");
  const [providerFilter, setProviderFilter] =
    useState<"All" | CourseProvider>("All");
  const [levelFilter, setLevelFilter] =
    useState<"All" | ExperienceLevel>("All");

  // Collect courses safely from all roadmaps
  const catalog = useMemo<AggregatedCourse[]>(() => {
    const items: AggregatedCourse[] = [];
    const seenKeys = new Set<string>();

    for (const roadmap of allRoadmaps) {
      const phases = Array.isArray(roadmap?.phases)
        ? roadmap.phases
        : [];

      for (const phase of phases) {
        const courses = Array.isArray(phase?.courses)
          ? phase.courses
          : [];

        for (const course of courses) {
          if (
            !course ||
            typeof course.title !== "string" ||
            typeof course.provider !== "string"
          ) {
            continue;
          }

          const dedupeKey =
            `${course.title.toLowerCase()}::${course.provider}`;

          if (seenKeys.has(dedupeKey)) continue;

          seenKeys.add(dedupeKey);

          items.push({
            course,
            roadmap,
            phaseTitle: phase.title || "Learning Phase",
          });
        }
      }
    }

    return items;
  }, [allRoadmaps]);

  // Search and filter courses
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return catalog.filter(({ course, roadmap, phaseTitle }) => {
      if (
        providerFilter !== "All" &&
        course.provider !== providerFilter
      ) {
        return false;
      }

      if (
        levelFilter !== "All" &&
        course.difficulty !== levelFilter
      ) {
        return false;
      }

      if (!q) return true;

      return (
        course.title.toLowerCase().includes(q) ||
        (course.creator || "").toLowerCase().includes(q) ||
        (course.description || "").toLowerCase().includes(q) ||
        roadmap.title.toLowerCase().includes(q) ||
        phaseTitle.toLowerCase().includes(q)
      );
    });
  }, [catalog, providerFilter, levelFilter, query]);

  return (
    <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Free course directory
        </h1>

        <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed">
          Browse and search every recommended free course across curated
          and generated roadmaps from YouTube, freeCodeCamp, NPTEL,
          and official documentation.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 mb-8">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by topic, course title, instructor, or role..."
              aria-label="Search free courses"
              className="w-full h-11 pl-10 pr-10 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8]"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={levelFilter}
            onChange={(e) =>
              setLevelFilter(
                e.target.value as "All" | ExperienceLevel
              )
            }
            aria-label="Filter by difficulty level"
            className="h-11 px-3.5 text-sm font-medium bg-[#F8FAFC] border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-[#1D4ED8] cursor-pointer md:w-44"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl === "All" ? "All levels" : lvl}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div
            role="group"
            aria-label="Filter by course provider"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
          >
            {PROVIDERS.map((prov) => {
              const active = providerFilter === prov;

              return (
                <button
                  key={prov}
                  type="button"
                  onClick={() => setProviderFilter(prov)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-white text-[#1D4ED8] shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {prov}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            Showing {filtered.length} of {catalog.length} resources
          </p>
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-slate-900">
            No matching courses found
          </p>

          <p className="mt-1.5 text-sm text-slate-600">
            Try clearing your search query or switching source filters.
          </p>

          <button
            type="button"
            onClick={() => {
              setQuery("");
              setProviderFilter("All");
              setLevelFilter("All");
            }}
            className="mt-5 px-4 py-2 text-sm font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {filtered.map(({ course, roadmap }) => {
            const isBookmarked = bookmarkedCourseIds.has(course.id);

            return (
              <article
                key={`${roadmap.id}-${course.id}`}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#F8FAFC]/60 transition-colors"
              >
                <div className="min-w-0 max-w-3xl">
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500 tabular-nums mb-1">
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

                  <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                    {course.title}
                  </h2>

                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {course.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => onOpenRoadmap(roadmap)}
                    className="mt-2.5 text-xs font-medium text-slate-500 hover:text-[#1D4ED8] underline underline-offset-4 decoration-slate-300 hover:decoration-[#1D4ED8] transition-colors cursor-pointer"
                  >
                    Part of {roadmap.title}
                  </button>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0">
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Open Course</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(roadmap, course)}
                    className={`inline-flex items-center gap-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isBookmarked
                        ? "text-[#1D4ED8]"
                        : "text-slate-500 hover:text-[#1D4ED8]"
                    }`}
                  >
                    {isBookmarked ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Bookmarked</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Bookmark</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
