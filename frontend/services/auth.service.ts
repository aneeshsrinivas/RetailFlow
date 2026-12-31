import { API_CONFIG, apiRequest } from "@/services/api-client";
import { DEV_MOCK_OTP, findMockUserByEmail } from "@/mocks/users.mock";
import type { AuthChallenge, AuthError, AuthSession } from "@/types/auth.types";

const SESSION_KEY = "rf_dev_session";
const CHALLENGE_KEY = "rf_dev_challenge";

export function isMockAuthEnabled(): boolean {
  return API_CONFIG.useMocks && process.env.NODE_ENV !== "production";
}

function makeError(code: AuthError["code"], message: string): AuthError {
  return { code, message };
}

export async function requestOtp(email: string): Promise<AuthChallenge> {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed || !trimmed.includes("@")) {
    throw makeError("INVALID_EMAIL", "Please enter a valid work email address.");
  }

  if (!isMockAuthEnabled()) {
    return apiRequest<AuthChallenge>("/auth/code", {
      method: "POST",
      body: JSON.stringify({ email: trimmed }),
    });
  }

  const user = findMockUserByEmail(trimmed);
  if (!user) {
    throw makeError(
      "USER_NOT_FOUND",
      "No account found for this email address."
    );
  }

  const challenge: AuthChallenge = {
    challengeId: `chg-${Date.now()}`,
    email: user.email,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  };

  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(CHALLENGE_KEY, JSON.stringify(challenge));
  }
  return challenge;
}

export async function verifyOtp(code: string): Promise<AuthSession> {
  if (!isMockAuthEnabled()) {
    return apiRequest<AuthSession>("/auth/verify", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
  }

  if (typeof window === "undefined") {
    throw makeError("UNAUTHORIZED", "Verification requires a browser context.");
  }

  const raw = window.sessionStorage.getItem(CHALLENGE_KEY);
  if (!raw) {
    throw makeError("OTP_EXPIRED", "Verification session expired. Please request a new code.");
  }

  const challenge = JSON.parse(raw) as AuthChallenge;
  if (new Date(challenge.expiresAt).getTime() < Date.now()) {
    window.sessionStorage.removeItem(CHALLENGE_KEY);
    throw makeError("OTP_EXPIRED", "This verification code has expired.");
  }

  if (code.trim() !== DEV_MOCK_OTP) {
    throw makeError("INVALID_OTP", "Invalid verification code. Try 123456 in dev mode.");
  }

  const user = findMockUserByEmail(challenge.email);
  if (!user) {
    throw makeError("USER_NOT_FOUND", "Account no longer exists.");
  }

  const now = new Date();
  const expires = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const session: AuthSession = {
    user: { ...user, sessionExpiresAt: expires.toISOString() },
    issuedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };

  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.sessionStorage.removeItem(CHALLENGE_KEY);
  return session;
}

export function getStoredMockSession(): AuthSession | null {
  if (!isMockAuthEnabled() || typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as AuthSession;
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setMockSessionByEmail(email: string): AuthSession | null {
  if (!isMockAuthEnabled() || typeof window === "undefined") return null;
  const user = findMockUserByEmail(email);
  if (!user) return null;
  const now = new Date();
  const expires = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const session: AuthSession = {
    user: { ...user, sessionExpiresAt: expires.toISOString() },
    issuedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function logoutSession(): Promise<void> {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(CHALLENGE_KEY);
  }
  if (!isMockAuthEnabled()) {
    await apiRequest("/auth/logout", { method: "POST" }).catch(() => undefined);
  }
}
