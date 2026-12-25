
import { Roadmap, SavedCourseBookmark } from "../types/roadmap";

const SAVED_ROADMAPS_KEY = "skillcircle_saved_roadmaps_v1";
const PROGRESS_MAP_KEY = "skillcircle_progress_map_v1";
const BOOKMARKS_KEY = "skillcircle_course_bookmarks_v1";

export interface RoadmapProgressSnapshot {
  completedCourseIds: string[];
  courseNotes: Record<string, string>;
  doneDeliverableIds: string[];
}

// Safely get roadmap phases
function getSafePhases(roadmap: Roadmap) {
  return Array.isArray(roadmap?.phases) ? roadmap.phases : [];
}

// Safely get courses
function getSafeCourses(phase: any) {
  return Array.isArray(phase?.courses) ? phase.courses : [];
}

// Safely get project deliverables
function getSafeDeliverables(phase: any) {
  return Array.isArray(phase?.project?.deliverables)
    ? phase.project.deliverables
    : [];
}

// Load saved roadmaps
export function loadSavedRoadmaps(): Roadmap[] {
  try {
    const raw = localStorage.getItem(SAVED_ROADMAPS_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (roadmap) =>
        roadmap &&
        typeof roadmap === "object" &&
        typeof roadmap.id === "string"
    );
  } catch {
    return [];
  }
}

// Save roadmaps
export function persistSavedRoadmaps(roadmaps: Roadmap[]): void {
  try {
    localStorage.setItem(
      SAVED_ROADMAPS_KEY,
      JSON.stringify(roadmaps)
    );
  } catch {
    // Ignore storage quota errors
  }
}

// Load progress
export function loadProgressMap(): Record<
  string,
  RoadmapProgressSnapshot
> {
  try {
    const raw = localStorage.getItem(PROGRESS_MAP_KEY);

    if (!raw) return {};

    const parsed = JSON.parse(raw);

    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

// Save progress
export function persistProgressMap(
  map: Record<string, RoadmapProgressSnapshot>
): void {
  try {
    localStorage.setItem(PROGRESS_MAP_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

// Apply saved progress to a roadmap
export function applyProgressToRoadmap(
  roadmap: Roadmap,
  progressMap: Record<string, RoadmapProgressSnapshot>,
  includeCourseProgress: boolean = true
): Roadmap {
  const phases = getSafePhases(roadmap);
  const snap = progressMap?.[roadmap.id];

  const completedSet = new Set(
    Array.isArray(snap?.completedCourseIds)
      ? snap.completedCourseIds
      : []
  );

  const doneSet = new Set(
    Array.isArray(snap?.doneDeliverableIds)
      ? snap.doneDeliverableIds
      : []
  );

  const notes = snap?.courseNotes || {};

  return {
    ...roadmap,
    phases: phases.map((phase) => ({
      ...phase,

      courses: getSafeCourses(phase).map((course: any) => ({
        ...course,

        completed: includeCourseProgress
          ? completedSet.has(course.id)
            ? true
            : course.completed ?? false
          : course.completed ?? false,

        note: includeCourseProgress
          ? notes[course.id] ?? course.note ?? ""
          : course.note ?? "",
      })),

      project: {
        title: phase.project?.title ?? "Learning Project",
        summary: phase.project?.summary ?? "",

        deliverables: getSafeDeliverables(phase).map(
          (deliverable: any) => ({
            ...deliverable,

            done: doneSet.has(deliverable.id)
              ? true
              : deliverable.done ?? false,
          })
        ),
      },
    })),
  };
}

// Extract progress from a roadmap
export function extractProgressSnapshot(
  roadmap: Roadmap
): RoadmapProgressSnapshot {
  const completedCourseIds: string[] = [];
  const courseNotes: Record<string, string> = {};
  const doneDeliverableIds: string[] = [];

  for (const phase of getSafePhases(roadmap)) {
    for (const course of getSafeCourses(phase)) {
      if (course.completed) {
        completedCourseIds.push(course.id);
      }

      if (course.note?.trim()) {
        courseNotes[course.id] = course.note;
      }
    }

    for (const deliverable of getSafeDeliverables(phase)) {
      if (deliverable.done) {
        doneDeliverableIds.push(deliverable.id);
      }
    }
  }

  return {
    completedCourseIds,
    courseNotes,
    doneDeliverableIds,
  };
}

// Calculate roadmap statistics
export function computeRoadmapStats(roadmap: Roadmap) {
  let totalCourses = 0;
  let completedCourses = 0;
  let totalDeliverables = 0;
  let doneDeliverables = 0;
  let totalHours = 0;
  let completedHours = 0;

  for (const phase of getSafePhases(roadmap)) {
    for (const course of getSafeCourses(phase)) {
      totalCourses += 1;

      const hours = Number(course.durationHours) || 0;
      totalHours += hours;

      if (course.completed) {
        completedCourses += 1;
        completedHours += hours;
      }
    }

    for (const deliverable of getSafeDeliverables(phase)) {
      totalDeliverables += 1;

      if (deliverable.done) {
        doneDeliverables += 1;
      }
    }
  }

  const totalItems = totalCourses + totalDeliverables;
  const completedItems = completedCourses + doneDeliverables;

  const percent =
    totalItems > 0
      ? Math.round((completedItems / totalItems) * 100)
      : 0;

  return {
    totalCourses,
    completedCourses,
    totalDeliverables,
    doneDeliverables,
    totalHours,
    completedHours,
    percent,
  };
}

// Load bookmarks
export function loadBookmarkedCourses(): SavedCourseBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Save bookmarks
export function persistBookmarkedCourses(
  bookmarks: SavedCourseBookmark[]
): void {
  try {
    localStorage.setItem(
      BOOKMARKS_KEY,
      JSON.stringify(bookmarks)
    );
  } catch {
    // Ignore storage quota errors
  }
}

// Export roadmap as Markdown
export function exportRoadmapAsMarkdown(
  roadmap: Roadmap
): string {
  const stats = computeRoadmapStats(roadmap);
  const phases = getSafePhases(roadmap);

  const lines: string[] = [
    `# ${roadmap.title || "Learning Roadmap"}`,
    "",
    roadmap.summary || "",
    "",
    `- **Category:** ${roadmap.category || "General"}`,
    `- **Level:** ${roadmap.level || "Beginner"}`,
    `- **Pace:** ${roadmap.weeklyHours || 0} hours/week · ${
      roadmap.totalWeeks || 0
    } weeks (${stats.totalHours} total course hours)`,
    `- **Progress:** ${stats.completedCourses}/${stats.totalCourses} courses completed (${stats.percent}%)`,
    "",
  ];

  const prerequisites = Array.isArray(roadmap.prerequisites)
    ? roadmap.prerequisites
    : [];

  if (prerequisites.length > 0) {
    lines.push("## Prerequisites");
    lines.push("");

    for (const prerequisite of prerequisites) {
      lines.push(`- ${prerequisite}`);
    }

    lines.push("");
  }

  for (const phase of phases) {
    lines.push(
      `## ${String(phase.order || 0).padStart(2, "0")}. ${
        phase.title || "Learning Phase"
      } (${phase.durationWeeks || 0} weeks)`
    );

    lines.push("");
    lines.push(phase.objective || "");
    lines.push("");

    const skills = Array.isArray(phase.skills)
      ? phase.skills
      : [];

    lines.push(`**Core Skills:** ${skills.join(" · ")}`);
    lines.push("");
    lines.push("### Free Courses");

    for (const course of getSafeCourses(phase)) {
      const check = course.completed ? "x" : " ";

      lines.push(
        `- [${check}] [${course.title}](${course.url}) — ${
          course.provider
        } · ${course.creator} · ${course.durationHours} hrs · ${
          course.difficulty
        }`
      );

      if (course.note?.trim()) {
        lines.push(`  - Note: ${course.note.trim()}`);
      }
    }

    lines.push("");

    const projectTitle =
      phase.project?.title || "Learning Project";

    lines.push(`### Milestone Project: ${projectTitle}`);
    lines.push(phase.project?.summary || "");

    for (const deliverable of getSafeDeliverables(phase)) {
      const check = deliverable.done ? "x" : " ";
      lines.push(`- [${check}] ${deliverable.text}`);
    }

    lines.push("");
  }

  return lines.join("\n");
}
