import type { AccountStatus, Permission, UserRole } from "./permission.types";

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  organizationId: string;
  currency?: string;
  assignedStoreIds: string[];
  activeStoreId?: string;
  supplierId?: string;
  permissions: Permission[];
  sessionExpiresAt: string;
  avatarInitials: string;
}

export interface AuthChallenge {
  challengeId: string;
  email: string;
  expiresAt: string;
}

export interface AuthSession {
  user: AuthenticatedUser;
  issuedAt: string;
  expiresAt: string;
}

export interface AuthError {
  code:
    | "INVALID_EMAIL"
    | "USER_NOT_FOUND"
    | "INVALID_OTP"
    | "OTP_EXPIRED"
    | "MOCK_DISABLED"
    | "SESSION_EXPIRED"
    | "UNAUTHORIZED"
    | "FORBIDDEN";
  message: string;
}
