"use client"

import { Sparkles } from "lucide-react"

export function LoadingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="relative">
        <div className="flex items-center gap-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-4 w-4 animate-bounce rounded-full bg-primary"
              style={{
                animationDelay: `${i * 0.15}s`,
                animationDuration: "0.8s",
              }}
            />
          ))}
        </div>
        <Sparkles className="absolute -right-6 -top-2 h-5 w-5 animate-pulse text-primary/60" />
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="text-lg">考え中</span>
        <span className="animate-pulse">...</span>
      </div>
      <p className="text-sm text-muted-foreground/70">
        お子さんにぴったりの答えを用意してるよ
      </p>
    </div>
  )
}
