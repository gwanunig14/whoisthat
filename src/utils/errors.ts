/* =========================================================
   Error normalization — maps raw errors to user messages
   ========================================================= */

export class ImdbApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly retryable: boolean = false,
  ) {
    super(message);
    this.name = "ImdbApiError";
  }
}

/** Maps a thrown value to a human-readable string for UI display. */
export function toUserMessage(err: unknown): string {
  if (err instanceof ImdbApiError) {
    if (err.status === 401 || err.status === 403) {
      return "Your IMDb session has expired. Please re-link your account.";
    }
    if (err.status === 429) {
      return "IMDb rate limit reached. Please wait a moment and try again.";
    }
    if (err.status != null && err.status >= 500) {
      return "IMDb is temporarily unavailable. Please try again shortly.";
    }
    return err.message || "An unexpected IMDb API error occurred.";
  }

  if (err instanceof TypeError && err.message.toLowerCase().includes("fetch")) {
    return "Network error — please check your connection and try again.";
  }

  if (err instanceof Error) {
    return err.message;
  }

  return "An unexpected error occurred. Please try again.";
}

/** Returns true if a thrown error is safe to retry. */
export function isRetryable(err: unknown): boolean {
  if (err instanceof ImdbApiError) return err.retryable;
  if (err instanceof TypeError) return true; // network errors
  return false;
}
