import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBgClass?: string;
  trend?: string;
  trendUp?: boolean;
  className?: string;
}

/**
 * Reusable metric card for dashboards and analytics.
 */
export const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  icon,
  iconBgClass = "bg-primary/10 border-primary/20",
  trend,
  trendUp,
  className,
}) => {
  return (
    <Card
      className={cn(
        "bg-slate-900 border-slate-800 text-slate-100 p-5 hover:border-slate-700 transition-all duration-200",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs text-slate-400 font-medium">{label}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {trend && (
            <p
              className={cn(
                "text-[11px] font-medium mt-0.5",
                trendUp ? "text-emerald-400" : "text-rose-400"
              )}
            >
              {trendUp ? "↑" : "↓"} {trend}
            </p>
          )}
        </div>
        <div
          className={cn(
            "p-3 rounded-xl border shrink-0",
            iconBgClass
          )}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
};
