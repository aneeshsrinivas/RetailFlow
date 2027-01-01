"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { getAuthorizedNavigation } from "@/config/navigation";
import { ROLE_LABELS } from "@/config/roles";
import { useAuth } from "@/hooks/useAuth";

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const navGroups = getAuthorizedNavigation(user);
  const searchableItems = navGroups.flatMap((g) =>
    g.items.map((item) => ({ ...item, group: g.title }))
  );
  const filteredItems = query.trim()
    ? searchableItems.filter(
        (i) =>
          i.label.toLowerCase().includes(query.toLowerCase()) ||
          i.group.toLowerCase().includes(query.toLowerCase())
      )
    : searchableItems;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const renderSidebarContent = () => (
    <>
      <div className="h-topbar flex items-center gap-2.5 px-5 border-b border-outline-subtle">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white">
          <span className="material-symbols-outlined text-[18px]">storefront</span>
        </div>
        <div className="leading-tight min-w-0">
          <p className="text-sm font-semibold text-ink">RetailFlow</p>
          <p className="text-[11px] text-ink-muted truncate">
            {user ? ROLE_LABELS[user.role] : "Workspace"}
            {user?.activeStoreId ? ` · ${user.activeStoreId}` : ""}
            {user?.supplierId ? ` · ${user.supplierId}` : ""}
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              {group.title}
            </p>
            {group.items.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/admin" &&
                  item.href !== "/manager" &&
                  item.href !== "/cashier" &&
                  item.href !== "/supplier" &&
                  pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150",
                    active
                      ? "bg-primary-container text-primary-active"
                      : "text-ink-secondary hover:bg-surface-hover hover:text-ink"
                  )}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {item.icon}
                  </span>
                  <span className="min-w-0 whitespace-normal leading-5">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-outline-subtle p-3 space-y-1">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Account
        </p>
        <Link
          href="/notifications"
          onClick={() => setMobileMenuOpen(false)}
          className={cn(
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/notifications"
              ? "bg-primary-container text-primary-active"
              : "text-ink-secondary hover:bg-surface-hover hover:text-ink"
          )}
        >
          <span className="material-symbols-outlined text-[18px]">notifications</span>
          <span>Notifications</span>
        </Link>
        <Link
          href="/profile"
          onClick={() => setMobileMenuOpen(false)}
          className={cn(
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/profile"
              ? "bg-primary-container text-primary-active"
              : "text-ink-secondary hover:bg-surface-hover hover:text-ink"
          )}
        >
          <span className="material-symbols-outlined text-[18px]">person</span>
          <span>My Profile</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-surface-hover hover:text-ink"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop 248px Sidebar */}
      <aside className="hidden md:flex w-sidebar shrink-0 flex-col border-r border-outline-subtle bg-surface">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex md:hidden bg-ink/30"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-sidebar max-w-[85vw] flex flex-col bg-surface border-r border-outline-subtle h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-topbar shrink-0 flex items-center justify-between gap-4 border-b border-outline-subtle bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden flex h-9 w-9 items-center justify-center rounded-md border border-outline bg-surface text-ink-secondary"
              aria-label="Open menu"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex w-full max-w-md items-center justify-between rounded-md border border-outline bg-surface-variant px-3 py-1.5 text-sm text-ink-muted hover:border-outline-focus transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <span className="material-symbols-outlined text-[18px]">search</span>
                <span className="truncate">Search workspace...</span>
              </span>
              <kbd className="hidden sm:inline rounded border border-outline bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/notifications"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-outline bg-surface text-ink-secondary hover:bg-surface-hover"
              title="Notifications"
            >
              <span className="material-symbols-outlined text-[18px]">notifications</span>
            </Link>
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-md border border-outline bg-surface px-2.5 py-1.5 text-sm hover:bg-surface-hover"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-container text-xs font-semibold text-primary">
                {user?.avatarInitials ?? "RF"}
              </span>
              <span className="hidden sm:inline font-medium text-ink">
                {user?.fullName ?? "Account"}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Role-scoped Global Search (G03) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/30 pt-24 p-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-outline bg-surface shadow-elevated overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-outline-subtle px-4 py-3">
              <span className="material-symbols-outlined text-ink-muted">search</span>
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages in your workspace..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-ink-muted hover:text-ink"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {filteredItems.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-ink-muted">
                  No matching pages found.
                </p>
              ) : (
                filteredItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-surface-hover"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-[18px] text-primary">
                        {item.icon}
                      </span>
                      <span className="font-medium text-ink">{item.label}</span>
                    </div>
                    <span className="text-xs text-ink-muted">{item.group}</span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
