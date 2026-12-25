
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import ExploreView from "./components/ExploreView";
import Footer from "./components/Footer";
import GenerateModal from "./components/GenerateModal";
import Navbar from "./components/Navbar";
import ResourcesView from "./components/ResourcesView";
import RoadmapView from "./components/RoadmapView";
import SavedView from "./components/SavedView";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { CURATED_ROADMAPS } from "./data/curatedRoadmaps";

import AdminDashboardPage from "./pages/AdminDashboardPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import StudentDashboardPage from "./pages/StudentDashboardPage";

import {
  generateRoadmapRequest,
  getMyRoadmapsRequest,
  updateCourseCompletionRequest,
  updateCourseNoteRequest,
} from "./services/roadmapApi";

import {
  CourseResource,
  GenerateRoadmapPayload,
  Roadmap,
  SavedCourseBookmark,
} from "./types/roadmap";

import {
  applyProgressToRoadmap,
  extractProgressSnapshot,
  loadBookmarkedCourses,
  loadProgressMap,
  persistBookmarkedCourses,
  persistProgressMap,
  persistSavedRoadmaps,
  RoadmapProgressSnapshot,
} from "./utils/storage";

const SELECTED_ROADMAP_KEY = "skillcircle_selected_roadmap";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();

  // Authentication status
  const { isAuthenticated, isInitializing } = useAuth();

  // Database roadmaps
  const [savedRoadmaps, setSavedRoadmaps] = useState<Roadmap[]>([]);

  // Remember selected roadmap
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>(
    () =>
      localStorage.getItem(SELECTED_ROADMAP_KEY) ||
      CURATED_ROADMAPS[0].id
  );

  // Local progress
  const [progressMap, setProgressMap] = useState<
    Record<string, RoadmapProgressSnapshot>
  >(() => loadProgressMap());

  // Bookmarks
  const [bookmarkedCourses, setBookmarkedCourses] = useState<
    SavedCourseBookmark[]
  >(() => loadBookmarkedCourses());

  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [generatorInitialTarget, setGeneratorInitialTarget] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);

    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  // Fetch roadmaps only after authentication is restored
  useEffect(() => {
    if (
      isInitializing ||
      !isAuthenticated ||
      (
        location.pathname !== "/dashboard" &&
        location.pathname !== "/saved" &&
        location.pathname !== "/roadmap"
      )
    ) {
      return;
    }

    let cancelled = false;

    getMyRoadmapsRequest()
      .then((roadmaps) => {
        if (cancelled) return;

        const uniqueRoadmaps = Array.from(
          new Map(
            roadmaps.map((roadmap) => [roadmap.id, roadmap])
          ).values()
        );

        setSavedRoadmaps(uniqueRoadmaps);
        persistSavedRoadmaps(uniqueRoadmaps);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          showToast(
            error instanceof Error
              ? error.message
              : "Unable to load your saved roadmaps."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    location.pathname,
    showToast,
    isAuthenticated,
    isInitializing,
  ]);

  // Identify database roadmaps
  const savedRoadmapIds = useMemo(
    () => new Set(savedRoadmaps.map((roadmap) => roadmap.id)),
    [savedRoadmaps]
  );

  // Select and remember roadmap
  const handleSelectRoadmap = (roadmap: Roadmap) => {
    setSelectedRoadmapId(roadmap.id);
    localStorage.setItem(SELECTED_ROADMAP_KEY, roadmap.id);
    navigate("/roadmap");
  };

  // Apply local progress only to curated roadmaps
  const getHydratedRoadmap = useCallback(
    (roadmap: Roadmap): Roadmap => {
      return applyProgressToRoadmap(
        roadmap,
        progressMap,
        !savedRoadmapIds.has(roadmap.id)
      );
    },
    [progressMap, savedRoadmapIds]
  );

  const allRoadmaps = useMemo<Roadmap[]>(() => {
    const map = new Map<string, Roadmap>();

    for (const roadmap of CURATED_ROADMAPS) {
      map.set(roadmap.id, roadmap);
    }

    for (const roadmap of savedRoadmaps) {
      map.set(roadmap.id, roadmap);
    }

    return Array.from(map.values()).map((roadmap) =>
      applyProgressToRoadmap(
        roadmap,
        progressMap,
        !savedRoadmapIds.has(roadmap.id)
      )
    );
  }, [savedRoadmaps, progressMap, savedRoadmapIds]);

  // Currently selected roadmap
  const activeRoadmap = useMemo<Roadmap>(() => {
    const found = allRoadmaps.find(
      (roadmap) => roadmap.id === selectedRoadmapId
    );

    return (
      found ||
      allRoadmaps[0] ||
      applyProgressToRoadmap(CURATED_ROADMAPS[0], progressMap)
    );
  }, [allRoadmaps, selectedRoadmapId, progressMap]);

  // Bookmarked course IDs
  const bookmarkedCourseIds = useMemo(
    () => new Set(bookmarkedCourses.map((b) => b.courseId)),
    [bookmarkedCourses]
  );

  // Generate roadmap
  const handleGenerateRoadmap = async (
    payload: GenerateRoadmapPayload
  ): Promise<boolean> => {
    setIsGenerating(true);
    setGenerationError(null);

    try {
      const generated = await generateRoadmapRequest(payload);

      setSavedRoadmaps((prev) => {
        const next = [
          generated,
          ...prev.filter((r) => r.id !== generated.id),
        ];

        persistSavedRoadmaps(next);
        return next;
      });

      setSelectedRoadmapId(generated.id);
      localStorage.setItem(SELECTED_ROADMAP_KEY, generated.id);

      navigate("/roadmap");
      showToast(`Created roadmap for ${generated.title}`);

      return true;
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to generate roadmap right now.";

      setGenerationError(message);
      return false;
    } finally {
      setIsGenerating(false);
    }
  };

  // Save or remove roadmap
  const handleToggleSaveRoadmap = (roadmap: Roadmap) => {
    setSavedRoadmaps((prev) => {
      const exists = prev.some((r) => r.id === roadmap.id);

      const next = exists
        ? prev.filter((r) => r.id !== roadmap.id)
        : [{ ...roadmap, updatedAt: new Date().toISOString() }, ...prev];

      persistSavedRoadmaps(next);

      showToast(
        exists ? "Removed from saved library" : "Saved to your library"
      );

      return next;
    });
  };

  // Update local progress
  const updateProgressForRoadmap = (
    roadmapId: string,
    updater: (roadmap: Roadmap) => Roadmap
  ) => {
    const base = allRoadmaps.find((r) => r.id === roadmapId);

    if (!base) return;

    const updated = updater(base);
    const snapshot = extractProgressSnapshot(updated);

    setProgressMap((prev) => {
      const next = { ...prev, [roadmapId]: snapshot };

      persistProgressMap(next);
      return next;
    });
  };

  // Toggle course completion
  const handleToggleCourseComplete = async (
    roadmapId: string,
    courseId: string
  ) => {
    if (savedRoadmapIds.has(roadmapId)) {
      const roadmap = savedRoadmaps.find(
        (r) => r.id === roadmapId
      );

      const course = roadmap?.phases
        ?.flatMap((phase) => phase.courses || [])
        .find((item) => item.id === courseId);

      if (!course) {
        showToast("Unable to find this course.");
        return;
      }

      const newStatus = !course.completed;

      try {
        await updateCourseCompletionRequest(courseId, newStatus);

        setSavedRoadmaps((prev) => {
          const next = prev.map((item) => {
            if (item.id !== roadmapId) return item;

            return {
              ...item,
              phases: item.phases.map((phase) => ({
                ...phase,
                courses: phase.courses.map((c) =>
                  c.id === courseId
                    ? { ...c, completed: newStatus }
                    : c
                ),
              })),
            };
          });

          persistSavedRoadmaps(next);
          return next;
        });

        showToast(
          newStatus
            ? "Course completed and saved"
            : "Course marked incomplete"
        );
      } catch (error) {
        showToast(
          error instanceof Error
            ? error.message
            : "Unable to save course progress."
        );
      }

      return;
    }

    // Curated roadmap: local storage
    updateProgressForRoadmap(roadmapId, (roadmap) => ({
      ...roadmap,
      phases: roadmap.phases.map((phase) => ({
        ...phase,
        courses: phase.courses.map((course) =>
          course.id === courseId
            ? { ...course, completed: !course.completed }
            : course
        ),
      })),
    }));
  };

  // Save course note
  const handleUpdateCourseNote = async (
    roadmapId: string,
    courseId: string,
    note: string
  ) => {
    if (savedRoadmapIds.has(roadmapId)) {
      try {
        await updateCourseNoteRequest(courseId, note);

        setSavedRoadmaps((prev) => {
          const next = prev.map((item) => {
            if (item.id !== roadmapId) return item;

            return {
              ...item,
              phases: item.phases.map((phase) => ({
                ...phase,
                courses: phase.courses.map((course) =>
                  course.id === courseId
                    ? { ...course, note }
                    : course
                ),
              })),
            };
          });

          persistSavedRoadmaps(next);
          return next;
        });

        showToast("Course note saved");
      } catch (error) {
        showToast(
          error instanceof Error
            ? error.message
            : "Unable to save course note."
        );
      }

      return;
    }

    // Curated roadmap: local storage
    updateProgressForRoadmap(roadmapId, (roadmap) => ({
      ...roadmap,
      phases: roadmap.phases.map((phase) => ({
        ...phase,
        courses: phase.courses.map((course) =>
          course.id === courseId ? { ...course, note } : course
        ),
      })),
    }));
  };

  // Toggle project deliverable
  const handleToggleDeliverable = (
    roadmapId: string,
    deliverableId: string
  ) => {
    updateProgressForRoadmap(roadmapId, (roadmap) => ({
      ...roadmap,
      phases: roadmap.phases.map((phase) => ({
        ...phase,
        project: {
          ...phase.project,
          deliverables: phase.project.deliverables.map((d) =>
            d.id === deliverableId
              ? { ...d, done: !d.done }
              : d
          ),
        },
      })),
    }));
  };

  // Reset local progress
  const handleResetProgress = (roadmapId: string) => {
    setProgressMap((prev) => {
      const next = { ...prev };

      delete next[roadmapId];

      persistProgressMap(next);
      return next;
    });

    showToast("Local project progress reset for this roadmap");
  };

  // Toggle bookmark
  const handleToggleBookmarkCourse = (
    roadmap: Roadmap,
    course: CourseResource
  ) => {
    setBookmarkedCourses((prev) => {
      const exists = prev.some((b) => b.courseId === course.id);

      const next = exists
        ? prev.filter((b) => b.courseId !== course.id)
        : [
            {
              courseId: course.id,
              roadmapId: roadmap.id,
              roadmapTitle: roadmap.title,
              course,
              savedAt: new Date().toISOString(),
            },
            ...prev,
          ];

      persistBookmarkedCourses(next);

      showToast(exists ? "Bookmark removed" : "Course bookmarked");
      return next;
    });
  };

  // Remove bookmark
  const handleRemoveBookmark = (courseId: string) => {
    setBookmarkedCourses((prev) => {
      const next = prev.filter((b) => b.courseId !== courseId);

      persistBookmarkedCourses(next);
      return next;
    });

    showToast("Bookmark removed");
  };

  // Remove saved roadmap
  const handleRemoveSavedRoadmap = (roadmapId: string) => {
    setSavedRoadmaps((prev) => {
      const next = prev.filter((r) => r.id !== roadmapId);

      persistSavedRoadmaps(next);
      return next;
    });

    showToast("Removed from saved library");
  };

  const openGeneratorModal = (initialTarget = "") => {
    setGeneratorInitialTarget(initialTarget);
    setGenerationError(null);
    setIsGeneratorOpen(true);
  };

  // Database course progress comes from MySQL.
  // Local storage is applied only to project deliverables.
  const hydratedSavedRoadmaps = useMemo(
    () =>
      savedRoadmaps.map((roadmap) =>
        applyProgressToRoadmap(roadmap, progressMap, false)
      ),
    [savedRoadmaps, progressMap]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <ScrollToTop />

      <Navbar onOpenGenerator={() => openGeneratorModal("")} />

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <ExploreView
                onSelectRoadmap={handleSelectRoadmap}
                onGenerateRoadmap={async (payload) => {
                  await handleGenerateRoadmap(payload);
                }}
                isGenerating={isGenerating}
                generationError={generationError}
                onClearError={() => setGenerationError(null)}
                getHydratedRoadmap={getHydratedRoadmap}
              />
            }
          />

          <Route
            path="/roadmap"
            element={
              <RoadmapView
                roadmap={activeRoadmap}
                isSaved={savedRoadmapIds.has(activeRoadmap.id)}
                onBackToExplore={() => navigate("/")}
                onToggleSaveRoadmap={handleToggleSaveRoadmap}
                onToggleCourseComplete={handleToggleCourseComplete}
                onUpdateCourseNote={handleUpdateCourseNote}
                onToggleDeliverable={handleToggleDeliverable}
                onResetProgress={handleResetProgress}
                bookmarkedCourseIds={bookmarkedCourseIds}
                onToggleBookmarkCourse={handleToggleBookmarkCourse}
                onCustomizeRoadmap={(title) => openGeneratorModal(title)}
              />
            }
          />

          <Route
            path="/resources"
            element={
              <ResourcesView
                allRoadmaps={allRoadmaps}
                bookmarkedCourseIds={bookmarkedCourseIds}
                onToggleBookmark={handleToggleBookmarkCourse}
                onOpenRoadmap={handleSelectRoadmap}
              />
            }
          />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["STUDENT", "ADMIN"]}>
                <StudentDashboardPage
                  savedRoadmaps={hydratedSavedRoadmaps}
                  bookmarkedCourses={bookmarkedCourses}
                  allRoadmaps={allRoadmaps}
                  onOpenRoadmap={handleSelectRoadmap}
                  onOpenGenerator={() => openGeneratorModal("")}
                  onNavigatePath={(path) => navigate(path)}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/saved"
            element={
              <ProtectedRoute allowedRoles={["STUDENT", "ADMIN"]}>
                <SavedView
                  savedRoadmaps={hydratedSavedRoadmaps}
                  bookmarkedCourses={bookmarkedCourses}
                  onOpenRoadmap={handleSelectRoadmap}
                  onRemoveRoadmap={handleRemoveSavedRoadmap}
                  onRemoveBookmark={handleRemoveBookmark}
                  onExploreClick={() => navigate("/")}
                  onOpenGenerator={() => openGeneratorModal("")}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminDashboardPage
                  allRoadmaps={allRoadmaps}
                  onOpenRoadmap={handleSelectRoadmap}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </div>

      <Footer />

      <GenerateModal
        open={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        onGenerate={handleGenerateRoadmap}
        isGenerating={isGenerating}
        error={generationError}
        onClearError={() => setGenerationError(null)}
        initialTarget={generatorInitialTarget}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 bg-[#0F172A] text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
