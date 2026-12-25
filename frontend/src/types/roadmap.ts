export type CourseProvider = "YouTube" | "freeCodeCamp" | "NPTEL" | "Official Docs";

export type ExperienceLevel = "Beginner" | "Intermediate" | "Advanced";

export type NavTab = "explore" | "roadmap" | "resources" | "saved";

export interface CourseResource {
  id: string;
  title: string;
  provider: CourseProvider;
  creator: string;
  format: string;
  durationHours: number;
  difficulty: ExperienceLevel;
  description: string;
  url: string;
  completed: boolean;
  note?: string;
}

export interface ProjectDeliverable {
  id: string;
  text: string;
  done: boolean;
}

export interface MilestoneProject {
  title: string;
  summary: string;
  deliverables: ProjectDeliverable[];
}

export interface RoadmapPhase {
  id: string;
  order: number;
  title: string;
  durationWeeks: number;
  objective: string;
  skills: string[];
  courses: CourseResource[];
  project: MilestoneProject;
}

export interface Roadmap {
  id: string;
  title: string;
  category: string;
  summary: string;
  level: ExperienceLevel;
  weeklyHours: number;
  totalWeeks: number;
  totalHours: number;
  prerequisites: string[];
  coverImage?: string;
  source: "curated" | "ai";
  createdAt: string;
  updatedAt: string;
  phases: RoadmapPhase[];
}

export interface GenerateRoadmapPayload {
  target: string;
  level: ExperienceLevel;
  weeklyHours: number;
  focusAreas?: string;
}

export interface SavedCourseBookmark {
  courseId: string;
  roadmapId: string;
  roadmapTitle: string;
  course: CourseResource;
  savedAt: string;
}
