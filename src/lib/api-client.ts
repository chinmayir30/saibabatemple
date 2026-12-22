// Single canonical fetch wrapper — never calls res.json() blindly on HTML 502/504 responses.

export interface ApiFieldIssue {
  path: (string | number)[];
  message: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly issues: ApiFieldIssue[];

  constructor(status: number, message: string, issues: ApiFieldIssue[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }
}

interface ErrorPayload {
  error?: unknown;
  issues?: unknown;
}

function parseIssues(raw: unknown): ApiFieldIssue[] {
  if (!Array.isArray(raw)) return [];
  const valid: ApiFieldIssue[] = [];
  for (const item of raw) {
    if (
      typeof item === "object" &&
      item !== null &&
      "message" in item &&
      typeof item.message === "string"
    ) {
      const path =
        "path" in item && Array.isArray(item.path)
          ? (item.path as unknown[]).filter(
              (segment): segment is string | number =>
                typeof segment === "string" || typeof segment === "number"
            )
          : [];
      valid.push({ path, message: item.message });
    }
  }
  return valid;
}

/**
 * Fetches JSON safely from same-origin API routes.
 * Handles non-JSON responses (HTML 502/504 error pages) cleanly with a user-friendly ApiError.
 */
export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: "same-origin",
    cache: "no-store",
    ...init,
  });

  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.toLowerCase().includes("application/json");

  if (!isJson) {
    if (!response.ok) {
      throw new ApiError(
        response.status,
        `Server returned an unexpected response (HTTP ${response.status}). Please try again.`
      );
    }
    throw new ApiError(
      502,
      "Server returned a non-JSON response. Please try again."
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      502,
      "Could not read the server response. Please try again."
    );
  }

  if (!response.ok) {
    const errorBody = (typeof payload === "object" && payload !== null
      ? payload
      : {}) as ErrorPayload;
    const message =
      typeof errorBody.error === "string" && errorBody.error.trim().length > 0
        ? errorBody.error
        : `Request failed (HTTP ${response.status}).`;
    throw new ApiError(response.status, message, parseIssues(errorBody.issues));
  }

  return payload as T;
}
