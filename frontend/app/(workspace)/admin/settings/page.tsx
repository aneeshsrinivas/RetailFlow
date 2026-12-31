"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function SystemSettingsPage() {
  const [orgName, setOrgName] = useState("RetailFlow Enterprise");
  const [currency, setCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("America/New_York");
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">System Settings</h1>
        <p className="text-sm text-ink-secondary">
          Organization defaults, localization, tax policy, and security preferences.
        </p>
      </div>

      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-outline-subtle pb-3">
          <h2 className="text-base font-semibold text-ink">Organization Defaults</h2>
          {saved && <Badge variant="success">Preferences Saved</Badge>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="orgName" className="text-sm font-medium text-ink">Organization Name</label>
            <input
              id="orgName"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="currency" className="text-sm font-medium text-ink">Default Currency</label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            >
              <option value="USD">USD ($)</option>
              <option value="INR">INR (₹)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="timezone" className="text-sm font-medium text-ink">Timezone</label>
            <select
              id="timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
            >
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-ink">Authentication Method</p>
            <p className="h-10 flex items-center rounded-md border border-outline-subtle bg-surface-variant px-3 text-sm text-ink-secondary">
              Passwordless Email OTP
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-outline-subtle flex justify-end">
          <Button onClick={() => setSaved(true)}>Save Settings</Button>
        </div>
      </Card>

      <Card className="p-6 space-y-2">
        <h2 className="text-base font-semibold text-ink">Backup & Recovery</h2>
        <p className="text-sm text-ink-secondary">
          Automated database snapshots and recovery triggers require connection to the production backend service.
        </p>
      </Card>
    </div>
  );
}
