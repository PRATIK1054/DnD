
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";

export type Severity = 'severe' | 'moderate' | 'mild';

export type SeverityBadgeTranslations = {
    severe: string;
    moderate: string;
    mild: string;
}

const severityConfig = {
  severe: {
    icon: ShieldAlert,
    className: "bg-chart-3/10 text-chart-3 border-chart-3/50",
  },
  moderate: {
    icon: AlertTriangle,
    className: "bg-chart-1/10 text-chart-1 border-chart-1/50",
  },
  mild: {
    icon: Info,
    className: "bg-chart-2/10 text-chart-2 border-chart-2/50",
  },
};

export function SeverityBadge({ severity, translations }: { severity: Severity; translations: SeverityBadgeTranslations }) {
  const config = severityConfig[severity] || severityConfig.mild;
  const Icon = config.icon;
  const label = translations[severity] || severity;

  return (
    <Badge variant="outline" className={`gap-1.5 font-medium text-sm capitalize ${config.className}`}>
      <Icon className="h-4 w-4" />
      {label}
    </Badge>
  );
}
