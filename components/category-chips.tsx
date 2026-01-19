"use client"

import { Cloud, Bug, Heart, Leaf, Utensils, Car } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CategoryChipsProps {
  onSelect: (question: string) => void
}

const categories = [
  { icon: Cloud, label: "空", question: "空はなぜ青いの？" },
  { icon: Bug, label: "動物", question: "なぜ犬はしっぽを振るの？" },
  { icon: Heart, label: "体", question: "なぜ心臓はドキドキするの？" },
  { icon: Leaf, label: "自然", question: "なぜ葉っぱは緑色なの？" },
  { icon: Utensils, label: "食べ物", question: "なぜ野菜を食べなきゃいけないの？" },
  { icon: Car, label: "乗り物", question: "なぜ飛行機は空を飛べるの？" },
]

export function CategoryChips({ onSelect }: CategoryChipsProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted-foreground">よくある質問カテゴリ</p>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Button
            key={category.label}
            variant="secondary"
            size="sm"
            onClick={() => onSelect(category.question)}
            className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-card-foreground transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
          >
            <category.icon className="h-4 w-4" />
            {category.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
