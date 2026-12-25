```typescript
import { GenerateRoadmapPayload, Roadmap } from "../types/roadmap";
import { apiClient, parseApiError } from "./apiClient";

export interface HealthResponse {
  status: string;
  service: string;
  aiReady: boolean;
}

// Check backend health
export async function checkApiHealth(): Promise<HealthResponse | null> {
  try {
    const { data } = await apiClient.get<HealthResponse>("/api/v1/health");
    return data;
  } catch {
    return null;
  }
}

// Generate a new roadmap
export async function generateRoadmapRequest(
  payload: GenerateRoadmapPayload
): Promise<Roadmap> {
  try {
    const { data } = await apiClient.post<Roadmap>(
      "/api/v1/roadmaps/generate",
      payload
    );
    return data;
  } catch (error) {
    throw new Error(parseApiError(error).message);
  }
}

// Retrieve all roadmaps
export async function getMyRoadmapsRequest(): Promise<Roadmap[]> {
  try {
    const { data } = await apiClient.get<Roadmap[]>("/api/v1/roadmaps");
    return data;
  } catch (error) {
    throw new Error(parseApiError(error).message);
  }
}

// Retrieve one roadmap by ID
export async function getRoadmapByIdRequest(
  id: string
): Promise<Roadmap> {
  try {
    const { data } = await apiClient.get<Roadmap>(
      "/api/v1/roadmaps/" + encodeURIComponent(id)
    );
    return data;
  } catch (error) {
    throw new Error(parseApiError(error).message);
  }
}

// Update course completion status
export async function updateCourseCompletionRequest(
  courseId: string,
  completed: boolean
): Promise<void> {
  try {
    await apiClient.patch(
      "/api/v1/roadmaps/courses/" +
        encodeURIComponent(courseId) +
        "/completion",
      { completed }
    );
  } catch (error) {
    throw new Error(parseApiError(error).message);
  }
}

// Update course notes
export async function updateCourseNoteRequest(
  courseId: string,
  note: string
): Promise<void> {
  try {
    await apiClient.patch(
      "/api/v1/roadmaps/courses/" +
        encodeURIComponent(courseId) +
        "/note",
      { note }
    );
  } catch (error) {
    throw new Error(parseApiError(error).message);
  }
}
```
