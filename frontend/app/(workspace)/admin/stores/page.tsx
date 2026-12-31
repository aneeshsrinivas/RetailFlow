import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const STORES = [
  { id: "STR-01", name: "Downtown Flagship", address: "140 Market Street, Suite 100", manager: "David Ross", terminals: 4, status: "ACTIVE" },
  { id: "STR-02", name: "Westside Express", address: "88 Harbor Blvd, Unit B", manager: "Priya Patel", terminals: 3, status: "ACTIVE" },
];

export default function StoreConfigurationPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Store Branch Configuration
          </h1>
          <p className="text-sm text-ink-secondary">
            Manage store locations, assigned managers, and POS terminal counts.
          </p>
        </div>
        <Button>
          <span className="material-symbols-outlined text-[18px]">add_business</span>
          Add Branch
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STORES.map((s) => (
          <Card key={s.id} className="p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-primary font-medium">{s.id}</p>
                <h2 className="text-lg font-semibold text-ink">{s.name}</h2>
                <p className="text-sm text-ink-secondary mt-0.5">{s.address}</p>
              </div>
              <Badge variant="success">{s.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-outline-subtle text-sm">
              <div>
                <p className="text-xs text-ink-muted">Assigned Manager</p>
                <p className="font-medium text-ink">{s.manager}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">POS Terminals</p>
                <p className="font-medium tabular-nums text-ink">{s.terminals} active</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
