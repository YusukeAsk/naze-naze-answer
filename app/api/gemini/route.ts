"use server"

import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

// 回答データの型定義
type Answer = {
  simpleAnswer1: string
  simpleAnswer2: string
  magicStory: string
  reverseQuestion: string
}

// AIへの指示（システムプロンプト）- トークン数を削減するため簡潔に
const SYSTEM_PROMPT = `子供の「なぜなぜ」に答える専門家。以下の4点をJSON形式で返す：
1. simpleAnswer1: 3歳児向けの短い言葉（パターン1）
2. simpleAnswer2: 3歳児向けの短い言葉（パターン2、異なる表現）
3. magicStory: 身近なものに例えたたとえ話
4. reverseQuestion: 子供への逆質問のヒント

JSON形式のみ返す。説明不要。`

// エラー時のデフォルト回答
const defaultAnswer: Answer = {
  simpleAnswer1: "それはとってもいい質問だね！一緒に調べてみようか。",
  simpleAnswer2: "すごい発見だね！その答えを一緒に探してみよう。",
  magicStory:
    "この質問の答えは、きっとどこかに隠れている宝物みたいなものだよ。一緒に冒険して探してみよう！本やインターネットっていう魔法の地図を使えば、きっと見つかるはず。",
  reverseQuestion: "○○ちゃんはどう思う？どんな答えだと思う？想像してみて！",
}

// キャッシュ機能（同じ質問を再リクエストしない）
const answerCache = new Map<string, { answer: Answer; timestamp: number }>()
const CACHE_MAX_SIZE = 100 // 最大キャッシュ数
const CACHE_EXPIRY = 24 * 60 * 60 * 1000 // 24時間（ミリ秒）

// キャッシュをクリーンアップする関数
function cleanCache() {
  const now = Date.now()
  for (const [key, value] of answerCache.entries()) {
    if (now - value.timestamp > CACHE_EXPIRY) {
      answerCache.delete(key)
    }
  }
  // キャッシュサイズが上限を超えた場合、古いものから削除
  if (answerCache.size > CACHE_MAX_SIZE) {
    const sortedEntries = Array.from(answerCache.entries()).sort(
      (a, b) => a[1].timestamp - b[1].timestamp
    )
    const toDelete = sortedEntries.slice(0, answerCache.size - CACHE_MAX_SIZE)
    toDelete.forEach(([key]) => answerCache.delete(key))
  }
}

// AIの回答からJSONを抽出する関数
function parseAnswerFromText(text: string): Answer {
  // コードブロック（```json ... ```）を除去
  let jsonText = text.trim()
  if (jsonText.startsWith("```json")) {
    jsonText = jsonText.replace(/^```json\s*/, "").replace(/\s*```$/, "")
  } else if (jsonText.startsWith("```")) {
    jsonText = jsonText.replace(/^```\s*/, "").replace(/\s*```$/, "")
  }
  jsonText = jsonText.trim()

  // JSONをパース
  try {
    const parsed = JSON.parse(jsonText)
    return {
      simpleAnswer1: parsed.simpleAnswer1 || defaultAnswer.simpleAnswer1,
      simpleAnswer2: parsed.simpleAnswer2 || defaultAnswer.simpleAnswer2,
      magicStory: parsed.magicStory || defaultAnswer.magicStory,
      reverseQuestion: parsed.reverseQuestion || defaultAnswer.reverseQuestion,
    }
  } catch {
    // JSONパースに失敗した場合はデフォルト回答を返す
    return defaultAnswer
  }
}

// APIエンドポイント（POSTリクエストを受け取る）
export async function POST(req: Request) {
  try {
    // 1. リクエストから質問を取得
    const { question } = (await req.json()) as { question?: string }
    if (!question || !question.trim()) {
      return NextResponse.json({ error: "質問が入力されていません" }, { status: 400 })
    }

    // キャッシュをクリーンアップ
    cleanCache()

    // 2. キャッシュをチェック（同じ質問はAPIを呼ばない）
    const questionKey = question.trim().toLowerCase()
    const cached = answerCache.get(questionKey)
    if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY) {
      console.log(`キャッシュから回答を返します: ${questionKey.substring(0, 30)}...`)
      return NextResponse.json(
        { answer: cached.answer },
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "X-Cache": "HIT", // キャッシュヒットを示すヘッダー
          },
        }
      )
    }

    // 3. 環境変数からAPIキーを取得
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: "APIキーが設定されていません。.env.localファイルにGEMINI_API_KEYを設定してください。" },
        { status: 500 }
      )
    }

    // 4. Gemini APIを初期化
    const genAI = new GoogleGenerativeAI(apiKey)
    
    // 5. 試行するモデル名のリスト（優先順位順）
    // Gemini 2.5 Flash-Lite を優先（より軽量でトークン消費が少ない）
    const modelsToTry = [
      "gemini-2.5-flash-lite", // Gemini 2.5 Flash-Lite（優先：軽量）
      "gemini-2.5-flash",      // Gemini 2.5 Flash（代替）
    ]
    
    let lastError: Error | null = null
    
    // 6. 各モデルを順番に試行
    for (const modelName of modelsToTry) {
      try {
        // モデルを取得
        const model = genAI.getGenerativeModel({ model: modelName })
        
        // AIに送るプロンプトを作成（簡潔に）
        const prompt = `${SYSTEM_PROMPT}\n質問: ${question.trim()}`
        
        // AIにリクエストを送信
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()
        
        // 回答をパースしてJSON形式に変換
        const answer = parseAnswerFromText(text)
        
        // キャッシュに保存
        answerCache.set(questionKey, { answer, timestamp: Date.now() })
        
        // 成功レスポンスを返す
        return NextResponse.json(
          { answer },
          {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "X-Cache": "MISS", // キャッシュミスを示すヘッダー
            },
          }
        )
      } catch (modelError: any) {
        const errorMessage = modelError?.message || ""
        
        // 404エラー（モデルが見つからない）の場合は次のモデルを試す
        if (errorMessage.includes("404") || errorMessage.includes("not found")) {
          lastError = modelError
          console.log(`モデル "${modelName}" が見つかりませんでした。次のモデルを試します...`)
          continue // 次のモデルを試す
        }
        
        // その他のエラーは即座にスロー
        throw modelError
      }
    }
    
    // 7. すべてのモデルで失敗した場合
    return NextResponse.json(
      {
        error: `すべてのモデルでエラーが発生しました。\n\n試行したモデル: ${modelsToTry.join(", ")}\n\n確認事項:\n1. APIキーが有効か確認してください: https://aistudio.google.com/\n2. 開発サーバーを再起動してください（環境変数の変更を反映するため）\n3. エラー詳細: ${lastError?.message || "不明"}`,
      },
      { status: 500 }
    )
  } catch (e) {
    // エラーが発生した場合
    console.error("Gemini API error:", e)
    
    const errorMessage = e instanceof Error ? e.message : "不明なエラーが発生しました"
    
    // エラーの種類に応じて適切なメッセージを返す
    if (errorMessage.includes("404") || errorMessage.includes("not found")) {
      return NextResponse.json(
        {
          error: `モデルが見つかりませんでした。\n\n確認事項:\n1. .env.localファイルにGEMINI_API_KEYが正しく設定されているか\n2. APIキーが有効か（Google AI Studioで確認: https://aistudio.google.com/）\n3. 開発サーバーを再起動したか（環境変数の変更を反映するため）\n\nエラー詳細: ${errorMessage}`,
        },
        { status: 404 }
      )
    }
    
    if (errorMessage.includes("429") || errorMessage.includes("quota")) {
      return NextResponse.json(
        {
          error: "APIの使用制限に達しました。しばらく時間をおいてから再試行してください。",
        },
        { status: 429 }
      )
    }
    
    if (errorMessage.includes("503") || errorMessage.includes("overloaded")) {
      return NextResponse.json(
        {
          error: "モデルが過負荷状態です。しばらく時間をおいてから再試行してください。",
        },
        { status: 503 }
      )
    }

    // その他のエラー
    return NextResponse.json(
      { error: `エラーが発生しました: ${errorMessage}` },
      { status: 500 }
    )
  }
}
