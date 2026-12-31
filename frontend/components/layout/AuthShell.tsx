import Link from "next/link";
import Image from "next/image";

export function AuthShell({
  title,
  subtitle,
  illustration = "/illustrations/auth/retail-store-hero.png",
  illustrationAlt = "RetailFlow Enterprise",
  children,
}: {
  title: string;
  subtitle: string;
  illustration?: string;
  illustrationAlt?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      <div className="flex-1 flex flex-col justify-between p-8 lg:p-12 bg-surface border-r border-outline-subtle">
        <Link href="/login" className="inline-flex items-center gap-2.5 w-fit">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-white">
            <span className="material-symbols-outlined text-[20px]">storefront</span>
          </div>
          <span className="text-lg font-semibold tracking-tight text-ink">RetailFlow</span>
        </Link>

        <div className="mx-auto w-full max-w-md py-10">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-sm text-ink-secondary">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>

        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>© 2026 RetailFlow Enterprise</span>
          <Link href="/dev/screens" className="hover:text-primary transition-colors">
            Screen Directory (Dev)
          </Link>
        </div>
      </div>

      <div className="hidden lg:flex lg:w-[48%] items-center justify-center bg-surface-variant p-12">
        <div className="max-w-lg text-center space-y-6">
          <div className="relative mx-auto aspect-square w-80 overflow-hidden rounded-xl border border-outline-subtle bg-surface shadow-card">
            <Image
              src={illustration}
              alt={illustrationAlt}
              fill
              className="object-contain p-4"
              priority
            />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-ink">
              Unified Retail Billing & AI Inventory
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Sub-second POS checkout, real-time stock control, supplier purchase orders, and demand forecasting in one light-first platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
