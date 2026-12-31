import { ROLE_PERMISSIONS } from "@/config/permissions";
import type { AuthenticatedUser } from "@/types/auth.types";
import type { AccountStatus, UserRole } from "@/types/permission.types";

export const DEV_MOCK_OTP = "123456";

function makeMockUser(params: {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  assignedStoreIds?: string[];
  activeStoreId?: string;
  supplierId?: string;
}): AuthenticatedUser {
  const parts = params.fullName.split(" ");
  const initials = parts.map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return {
    id: params.id,
    fullName: params.fullName,
    email: params.email.toLowerCase(),
    role: params.role,
    status: params.status,
    organizationId: "ORG-RETAILFLOW-01",
    assignedStoreIds: params.assignedStoreIds ?? [],
    activeStoreId: params.activeStoreId,
    supplierId: params.supplierId,
    permissions: [...ROLE_PERMISSIONS[params.role]],
    sessionExpiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    avatarInitials: initials,
  };
}

export const MOCK_AUTH_USERS: AuthenticatedUser[] = [
  makeMockUser({
    id: "usr-admin-01",
    fullName: "Sarah Lin",
    email: "admin@retailflow.test",
    role: "ADMIN",
    status: "ACTIVE",
  }),
  makeMockUser({
    id: "usr-mgr-01",
    fullName: "David Ross",
    email: "manager@retailflow.test",
    role: "MANAGER",
    status: "ACTIVE",
    assignedStoreIds: ["STR-01"],
    activeStoreId: "STR-01",
  }),
  makeMockUser({
    id: "usr-mgr-02",
    fullName: "Priya Patel",
    email: "manager2@retailflow.test",
    role: "MANAGER",
    status: "ACTIVE",
    assignedStoreIds: ["STR-02"],
    activeStoreId: "STR-02",
  }),
  makeMockUser({
    id: "usr-cash-01",
    fullName: "Maya Chen",
    email: "cashier@retailflow.test",
    role: "CASHIER",
    status: "ACTIVE",
    assignedStoreIds: ["STR-01"],
    activeStoreId: "STR-01",
  }),
  makeMockUser({
    id: "usr-cash-02",
    fullName: "Arjun Rao",
    email: "cashier2@retailflow.test",
    role: "CASHIER",
    status: "ACTIVE",
    assignedStoreIds: ["STR-02"],
    activeStoreId: "STR-02",
  }),
  makeMockUser({
    id: "usr-sup-104",
    fullName: "Elena Martinez",
    email: "supplier@retailflow.test",
    role: "SUPPLIER",
    status: "ACTIVE",
    supplierId: "SUP-104",
  }),
  makeMockUser({
    id: "usr-sup-105",
    fullName: "Marco Silva",
    email: "supplier2@retailflow.test",
    role: "SUPPLIER",
    status: "ACTIVE",
    supplierId: "SUP-105",
  }),
  makeMockUser({
    id: "usr-pending-01",
    fullName: "Pending Supplier",
    email: "pending@retailflow.test",
    role: "SUPPLIER",
    status: "PENDING_APPROVAL",
  }),
  makeMockUser({
    id: "usr-suspended-01",
    fullName: "Suspended Admin",
    email: "suspended@retailflow.test",
    role: "ADMIN",
    status: "SUSPENDED",
  }),
  makeMockUser({
    id: "usr-rejected-01",
    fullName: "Rejected Applicant",
    email: "rejected@retailflow.test",
    role: "SUPPLIER",
    status: "REJECTED",
  }),
  makeMockUser({
    id: "usr-deactivated-01",
    fullName: "Deactivated Staff",
    email: "deactivated@retailflow.test",
    role: "CASHIER",
    status: "DEACTIVATED",
    assignedStoreIds: ["STR-01"],
  }),
];

export function findMockUserByEmail(email: string): AuthenticatedUser | undefined {
  const normalized = email.trim().toLowerCase();
  return MOCK_AUTH_USERS.find((u) => u.email === normalized);
}
