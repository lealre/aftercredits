// The self-service account flows: sign-up, email confirmation, password reset.
// All of these are called without a session, so they use fetch directly rather
// than the authenticated wrapper.
import { getErrorMessage } from "@/services/authService";

const API_BASE_URL = "/api";

export interface SignupRequest {
  username: string;
  name?: string;
  email: string;
  password: string;
}

// Mirrors the backend's password policy, so the form can say so before a round trip.
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 72;

/** A failed account request: the server's status and its message. */
export class AccountError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "AccountError";
  }
}

const post = async (path: string, body: unknown, fallback: string): Promise<void> => {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AccountError("Could not reach the server. Check your connection and try again.", 0);
  }
  if (response.ok) return;
  if (response.status === 429) {
    throw new AccountError("Too many attempts. Wait a minute and try again.", 429);
  }
  let message = fallback;
  try {
    message = getErrorMessage(await response.json()) || fallback;
  } catch {
    // not JSON: keep the fallback
  }
  throw new AccountError(message, response.status);
};

export const signUp = (payload: SignupRequest) =>
  post("/signup", payload, "Could not create the account");

export const verifyEmail = (token: string) =>
  post("/auth/verify-email", { token }, "This link is invalid or has expired");

export const resendVerification = (email: string) =>
  post("/auth/resend-verification", { email }, "Could not send the email");

export const forgotPassword = (email: string) =>
  post("/auth/forgot-password", { email }, "Could not send the email");

export const resetPassword = (token: string, newPassword: string) =>
  post("/auth/reset-password", { token, newPassword }, "Could not update the password");

/** The message to show for a caught error from one of the calls above. */
export const accountErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Something went wrong";
