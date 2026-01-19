"use client"

import React from "react"
import { useState, useEffect, useRef } from "react"
import { Mic, MicOff, Send, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface QuestionInputProps {
  onSubmit: (question: string) => void
  isLoading: boolean
}

// Web Speech APIの型定義
interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onend: (() => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEvent {
  error: string
}

interface SpeechRecognitionResultList {
  length: number
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  length: number
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

declare global {
  interface Window {
    SpeechRecognition: {
      new (): SpeechRecognition
    }
    webkitSpeechRecognition: {
      new (): SpeechRecognition
    }
  }
}

export function QuestionInput({ onSubmit, isLoading }: QuestionInputProps) {
  const [question, setQuestion] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const shouldAutoSubmitRef = useRef(false)
  const questionRef = useRef("")
  const onSubmitRef = useRef(onSubmit)
  const isLoadingRef = useRef(isLoading)

  // refを最新の値に更新
  useEffect(() => {
    questionRef.current = question
    onSubmitRef.current = onSubmit
    isLoadingRef.current = isLoading
  }, [question, onSubmit, isLoading])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        setIsSupported(true)
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = false
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = "ja-JP"

        recognitionRef.current.onresult = (event) => {
          const transcript = Array.from(event.results)
            .map((result) => result[0].transcript)
            .join("")
          setQuestion(transcript)
          questionRef.current = transcript
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
          // 音声認識終了後、自動で送信
          if (shouldAutoSubmitRef.current && questionRef.current.trim() && !isLoadingRef.current) {
            shouldAutoSubmitRef.current = false
            onSubmitRef.current(questionRef.current.trim())
          }
        }

        recognitionRef.current.onerror = () => {
          setIsListening(false)
          shouldAutoSubmitRef.current = false
        }
      }
    }
  }, [])

  const toggleListening = () => {
    if (!recognitionRef.current) return

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
      shouldAutoSubmitRef.current = false
    } else {
      shouldAutoSubmitRef.current = true
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const handleSubmit = () => {
    if (question.trim() && !isLoading) {
      onSubmit(question.trim())
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="w-full space-y-3">
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="子供の質問を入力してね..."
            className={cn(
              "w-full rounded-2xl border-2 border-border bg-card px-4 py-4 pr-12 text-base",
              "placeholder:text-muted-foreground",
              "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
              "transition-all duration-200",
              isListening && "border-red-400 ring-2 ring-red-200"
            )}
            disabled={isLoading}
          />
          <Sparkles className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/40" />
        </div>

        {isSupported && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleListening}
            disabled={isLoading}
            className={cn(
              "h-14 w-14 shrink-0 rounded-2xl border-2 transition-all duration-300",
              isListening
                ? "border-red-400 bg-red-50 text-red-500 hover:bg-red-100"
                : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
            )}
            aria-label={isListening ? "音声入力を停止" : "音声入力を開始"}
          >
            {isListening ? (
              <div className="relative">
                <MicOff className="h-6 w-6" />
                <span className="absolute -right-1 -top-1 h-3 w-3 animate-ping rounded-full bg-red-500" />
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-red-500" />
              </div>
            ) : (
              <Mic className="h-6 w-6" />
            )}
          </Button>
        )}

        <Button
          type="button"
          onClick={handleSubmit}
          disabled={!question.trim() || isLoading}
          className="h-14 w-14 shrink-0 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90"
          aria-label="質問を送信"
        >
          <Send className="h-6 w-6" />
        </Button>
      </div>

      {isListening && (
        <div className="flex items-center justify-center gap-2 text-sm text-red-500">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-4 w-1 animate-pulse rounded-full bg-red-400"
                style={{
                  animationDelay: `${i * 0.15}s`,
                  animationDuration: "0.6s",
                }}
              />
            ))}
          </div>
          <span>聞いてるよ...</span>
        </div>
      )}
    </div>
  )
}
