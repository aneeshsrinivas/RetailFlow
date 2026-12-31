import { API_CONFIG, apiRequest } from "@/services/api-client";
import { DEV_MOCK_OTP, findMockUserByEmail } from "@/mocks/users.mock";
import type {
  AuthChallenge,
  AuthError,
  AuthSession,
  AuthenticatedUser,
} from "@/types/auth.types";

const SESSION_KEY = "rf_dev_session";
const CHALLENGE_KEY = "rf_dev_challenge";
const OTP_VALIDITY_MS = 10 * 60 * 1000;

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

  const expiresAt = new Date(Date.now() + OTP_VALIDITY_MS).toISOString();

  if (!isMockAuthEnabled()) {
    await apiRequest<{ message?: string }>("/auth/code", {
      method: "POST",
      body: JSON.stringify({ email: trimmed }),
    });
    const challenge: AuthChallenge = {
      challengeId: `srv-${Date.now()}`,
      email: trimmed,
      expiresAt,
    };
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(CHALLENGE_KEY, JSON.stringify(challenge));
    }
    return challenge;
  }

  const user = findMockUserByEmail(trimmed);
  if (!user) {
    throw makeError("USER_NOT_FOUND", "No account found for this email address.");
  }

  const challenge: AuthChallenge = {
    challengeId: `chg-${Date.now()}`,
    email: user.email,
    expiresAt,
  };

  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(CHALLENGE_KEY, JSON.stringify(challenge));
  }
  return challenge;
}

export async function verifyOtp(code: string): Promise<AuthSession> {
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

  if (!isMockAuthEnabled()) {
    await apiRequest<void>("/auth/verify", {
      method: "POST",
      body: JSON.stringify({ email: challenge.email, code: code.trim() }),
    });
    const session = await fetchServerSession();
    if (!session) {
      throw makeError("UNAUTHORIZED", "Unable to establish session after verification.");
    }
    window.sessionStorage.removeItem(CHALLENGE_KEY);
    return session;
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

export async function fetchServerSession(): Promise<AuthSession | null> {
  if (isMockAuthEnabled()) {
    return getStoredMockSession();
  }
  try {
    const data = await apiRequest<
      Omit<AuthenticatedUser, "avatarInitials" | "sessionExpiresAt"> & {
        issuedAt: string;
        expiresAt: string;
      }
    >("/auth/session", { method: "GET" });

    const initials = data.fullName
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return {
      user: {
        ...data,
        avatarInitials: initials || "RF",
        sessionExpiresAt: data.expiresAt,
      },
      issuedAt: data.issuedAt,
      expiresAt: data.expiresAt,
    };
  } catch {
    return null;
  }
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
    await apiRequest<void>("/auth/sign-out", { method: "POST" });
  }
}
