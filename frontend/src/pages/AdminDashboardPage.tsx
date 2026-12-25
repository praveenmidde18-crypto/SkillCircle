import { useMemo } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { CURATED_ROADMAPS } from "../data/curatedRoadmaps";
import { CourseProvider, Roadmap } from "../types/roadmap";
import { computeRoadmapStats } from "../utils/storage";
import { API_BASE_URL } from "../services/apiClient";

interface AdminDashboardPageProps {
  allRoadmaps: Roadmap[];
  onOpenRoadmap: (roadmap: Roadmap) => void;
}

const AUTH_ENDPOINTS = [
  { method: "POST", path: "/api/v1/auth/register", purpose: "Create student account in PostgreSQL" },
  { method: "POST", path: "/api/v1/auth/login", purpose: "Authenticate credentials & issue JWT" },
  { method: "POST", path: "/api/v1/auth/refresh", purpose: "Rotate HttpOnly refresh cookie & access token" },
  { method: "POST", path: "/api/v1/auth/forgot-password", purpose: "Send expiring reset token email" },
  { method: "POST", path: "/api/v1/auth/reset-password", purpose: "Verify token & update hashed password" },
  { method: "GET", path: "/api/v1/auth/me", purpose: "Return authenticated profile & role" },
];

export default function AdminDashboardPage({
  allRoadmaps,
  onOpenRoadmap,
}: AdminDashboardPageProps) {
  const { user } = useAuth();

  const providerCounts = useMemo(() => {
    const counts: Record<CourseProvider, number> = {
      YouTube: 0,
      freeCodeCamp: 0,
      NPTEL: 0,
      "Official Docs": 0,
    };
    let totalCourses = 0;

    for (const roadmap of CURATED_ROADMAPS) {
      for (const phase of roadmap.phases) {
        for (const course of phase.courses) {
          counts[course.provider] += 1;
          totalCourses += 1;
        }
      }
    }
    return { counts, totalCourses };
  }, []);

  return (
    <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-12">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] mb-2">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Administrator Console</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Admin dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Signed in as {user?.fullName} · {user?.email}
          </p>
        </div>
        <p className="text-xs text-slate-500">
          API Target:{" "}
          <span className="font-mono text-slate-700">
            {API_BASE_URL || "Same-origin proxy"}
          </span>
        </p>
      </section>

      {/* Catalog Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8">
        <div>
          <p className="font-display text-3xl font-bold text-[#1D4ED8] tabular-nums">
            {CURATED_ROADMAPS.length}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Curated Tracks</p>
          <p className="mt-0.5 text-xs text-slate-500">Published role roadmaps</p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {providerCounts.totalCourses}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">Catalog Courses</p>
          <p className="mt-0.5 text-xs text-slate-500">Verified free sources</p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {providerCounts.counts.YouTube + providerCounts.counts.freeCodeCamp}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">
            YouTube & freeCodeCamp
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {providerCounts.counts.YouTube} YT · {providerCounts.counts.freeCodeCamp} fCC
          </p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {providerCounts.counts.NPTEL + providerCounts.counts["Official Docs"]}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">
            NPTEL & Official Docs
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {providerCounts.counts.NPTEL} NPTEL · {providerCounts.counts["Official Docs"]}{" "}
            Docs
          </p>
        </div>
      </section>

      {/* Roadmaps Catalog Table */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Roadmap catalog overview
        </h2>
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-5">Track</th>
                <th className="py-3.5 px-5">Category</th>
                <th className="py-3.5 px-5">Level</th>
                <th className="py-3.5 px-5 text-right">Weeks</th>
                <th className="py-3.5 px-5 text-right">Courses</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allRoadmaps.map((roadmap) => {
                const stats = computeRoadmapStats(roadmap);
                return (
                  <tr
                    key={roadmap.id}
                    className="hover:bg-[#F8FAFC]/70 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-medium text-slate-900 whitespace-nowrap">
                      {roadmap.title}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 whitespace-nowrap">
                      {roadmap.category}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 whitespace-nowrap">
                      {roadmap.level}
                    </td>
                    <td className="py-3.5 px-5 text-right text-slate-700 tabular-nums">
                      {roadmap.totalWeeks}
                    </td>
                    <td className="py-3.5 px-5 text-right text-slate-700 tabular-nums">
                      {stats.totalCourses}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenRoadmap(roadmap)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] cursor-pointer"
                      >
                        <span>Inspect</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Spring Boot Auth Endpoint Reference */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Spring Boot authentication endpoints
        </h2>
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {AUTH_ENDPOINTS.map((ep) => (
            <div
              key={ep.path}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-semibold text-[#1D4ED8] w-12 shrink-0">
                  {ep.method}
                </span>
                <code className="font-mono text-xs text-slate-800 truncate">
                  {ep.path}
                </code>
              </div>
              <p className="text-xs text-slate-500">{ep.purpose}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
