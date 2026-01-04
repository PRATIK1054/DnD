
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";

export type Severity = 'severe' | 'moderate' | 'mild';

const severityConfig = {
  severe: {
    label: "Severe",
    icon: ShieldAlert,
    className: "bg-chart-3/10 text-chart-3 border-chart-3/50",
  },
  moderate: {
    label: "Moderate",
    icon: AlertTriangle,
    className: "bg-chart-1/10 text-chart-1 border-chart-1/50",
  },
  mild: {
    label: "Mild",
    icon: Info,
    className: "bg-chart-2/10 text-chart-2 border-chart-2/50",
  },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const config = severityConfig[severity] || severityConfig.mild;
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={`gap-1.5 font-medium text-sm capitalize ${config.className}`}>
      <Icon className="h-4 w-4" />
      {config.label}
    </Badge>
  );
}
