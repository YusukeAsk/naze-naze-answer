"use client"

import { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface AnswerCardProps {
  icon: ReactNode
  title: string
  content: string
  variant?: "simple" | "detailed" | "magic" | "question"
}

const variantStyles = {
  simple: {
    card: "border-l-4 border-l-primary bg-gradient-to-r from-primary/5 to-transparent",
    iconBg: "bg-primary/10 text-primary",
    title: "text-primary",
  },
  detailed: {
    card: "border-l-4 border-l-accent bg-gradient-to-r from-accent/5 to-transparent",
    iconBg: "bg-accent/10 text-accent-foreground",
    title: "text-accent-foreground",
  },
  magic: {
    card: "border-l-4 border-l-chart-3 bg-gradient-to-r from-chart-3/5 to-transparent",
    iconBg: "bg-chart-3/10 text-chart-3",
    title: "text-chart-3",
  },
  question: {
    card: "border-l-4 border-l-chart-4 bg-gradient-to-r from-chart-4/5 to-transparent",
    iconBg: "bg-chart-4/10 text-chart-4",
    title: "text-chart-4",
  },
}

export function AnswerCard({ icon, title, content, variant = "simple" }: AnswerCardProps) {
  const styles = variantStyles[variant]

  return (
    <Card className={cn("overflow-hidden transition-all duration-300 hover:shadow-md", styles.card)}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-3 text-base font-medium">
          <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", styles.iconBg)}>
            {icon}
          </div>
          <span className={styles.title}>{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-card-foreground leading-relaxed">{content}</p>
      </CardContent>
    </Card>
  )
}
