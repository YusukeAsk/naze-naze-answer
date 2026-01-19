"use client"

import { Baby, Wand2, MessageCircleQuestion } from "lucide-react"
import { AnswerCard } from "@/components/answer-card"

export interface Answer {
  simpleAnswer1: string
  simpleAnswer2: string
  magicStory: string
  reverseQuestion: string
}

interface AnswerDisplayProps {
  answer: Answer
  question: string
}

export function AnswerDisplay({ answer, question }: AnswerDisplayProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-primary/10 p-4">
        <p className="text-sm font-medium text-primary">質問</p>
        <p className="mt-1 text-lg font-medium text-card-foreground">{question}</p>
      </div>

      <div className="grid gap-4">
        <AnswerCard
          icon={<Baby className="h-4 w-4" />}
          title="子供への一言回答（パターン1）"
          content={answer.simpleAnswer1}
          variant="simple"
        />
        
        <AnswerCard
          icon={<Baby className="h-4 w-4" />}
          title="子供への一言回答（パターン2）"
          content={answer.simpleAnswer2}
          variant="simple"
        />
        
        <AnswerCard
          icon={<Wand2 className="h-4 w-4" />}
          title="魔法のたとえ話"
          content={answer.magicStory}
          variant="magic"
        />
        
        <AnswerCard
          icon={<MessageCircleQuestion className="h-4 w-4" />}
          title="逆質問のヒント"
          content={answer.reverseQuestion}
          variant="question"
        />
      </div>
    </div>
  )
}
