import { RouteGuard } from "@/components/auth/RouteGuard";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard>
      <WorkspaceShell>{children}</WorkspaceShell>
    </RouteGuard>
  );
}
