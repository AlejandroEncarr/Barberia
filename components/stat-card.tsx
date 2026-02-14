import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string
  icon: LucideIcon
  trend?: string
  trendUp?: boolean
  className?: string
  accent?: "orange" | "purple" | "emerald"
}

const accentColors = {
  orange: {
    text: "text-primary",
    bg: "bg-primary/10",
    gradient: "from-orange-500/10 to-pink-500/10",
  },
  purple: {
    text: "text-purple-500",
    bg: "bg-purple-500/10",
    gradient: "from-purple-500/10 to-purple-600/10",
  },
  emerald: {
    text: "text-emerald-500",
    bg: "bg-emerald-500/10",
    gradient: "from-emerald-500/10 to-emerald-600/10",
  },
}

export function StatCard({ title, value, icon: Icon, trend, trendUp, className, accent = "orange" }: StatCardProps) {
  const colors = accentColors[accent]
  
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[2rem] bg-card/60 backdrop-blur-md border border-border p-6 shadow-2xl shadow-black/20",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className={cn("text-3xl font-bold", colors.text)}>{value}</p>
          {trend && (
            <p className={cn("text-xs font-medium", trendUp ? "text-emerald-500" : "text-muted-foreground")}>
              {trendUp ? "↑" : ""} {trend}
            </p>
          )}
        </div>
        <div className={cn("p-3 rounded-2xl", colors.bg)}>
          <Icon className={cn("w-6 h-6", colors.text)} />
        </div>
      </div>
      {/* Decorative gradient */}
      <div className={cn("absolute -bottom-8 -right-8 w-32 h-32 bg-gradient-to-br rounded-full blur-2xl", colors.gradient)} />
    </div>
  )
}
