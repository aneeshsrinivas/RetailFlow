"use client";

import { useState } from "react";
import { apiRequest } from "@/services/api-client";
import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";

export default function SupplierRegistrationPage() {
  const [message, setMessage] = useState("");
  const [categories, setCategories] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) return;
    setSubmitting(true);
    try {
      await apiRequest("/onboarding/apply", {
        method: "POST",
        body: JSON.stringify({
          organization: "retailflow",
          business: companyName,
          fullName: contactName,
          email,
          taxId,
          phone,
          address: [street, city, state, postalCode].join(", "),
          categories,
        }),
      });
      setMessage(
        "Check your inbox for the confirmation link before administrator review.",
      );
    } catch {
      setMessage("Unable to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Supplier Registration"
      subtitle="Apply to supply RetailFlow stores. All vendor applications are reviewed by an administrator."
      illustration="/illustrations/auth/supplier-registration.png"
      illustrationAlt="Supplier Registration"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Business & Contact Details
          </p>
          <input
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Legal business name"
            className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              placeholder="Tax ID / GSTIN"
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            />
            <input
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Primary contact person"
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Business email"
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            />
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number"
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-outline-subtle">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Dispatch Address
          </p>
          <input
            required
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="Street address"
            className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            />
            <input
              required
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="State"
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            />
            <input
              required
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="Postal code"
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-ink-secondary">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 rounded border-outline"
            required
          />
          <span>
            I confirm that the business details provided are accurate and
            understand that access is granted after administrator approval.
          </span>
        </label>

        <input
          required
          className="w-full rounded-md border border-outline h-10 px-3 text-sm"
          placeholder="Product categories"
          value={categories}
          onChange={(e) => setCategories(e.target.value)}
        />
        <p role="status">{message}</p>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={submitting || !confirmed}
        >
          {submitting ? "Submitting application..." : "Submit Application"}
        </Button>

        <div className="text-center">
          <Link
            href="/login"
            className="text-xs font-medium text-primary hover:underline"
          >
            Already approved? Sign in
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
