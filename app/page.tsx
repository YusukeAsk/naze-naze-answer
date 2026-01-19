"use client"

import { useState } from "react"
import { Sparkles } from "lucide-react"
import { QuestionInput } from "@/components/question-input"
import { CategoryChips } from "@/components/category-chips"
import { AnswerDisplay, Answer } from "@/components/answer-display"
import { LoadingAnimation } from "@/components/loading-animation"

// サンプルの回答データ（将来的にAI APIに置き換え）
const sampleAnswers: Record<string, Answer> = {
  "空はなぜ青いの？": {
    simpleAnswer1: "お空にはね、目に見えない小さな粒々がいっぱいあるの。太陽の光がその粒々にぶつかると、青い光だけがあちこちに散らばって、お空が青く見えるんだよ！",
    simpleAnswer2: "太陽の光には虹みたいにいろんな色が隠れているの。その中で青い色だけがお空の中でいっぱい飛び回るから、お空が青く見えるんだよ！",
    magicStory: "お空は大きな青いクレヨンで塗られているわけじゃないんだよ。太陽さんが出している光の中には、虹みたいにいろんな色が隠れているの。その光がお空を通るとき、青い色の光だけがお空の中でダンスを始めて、あっちこっちに飛び回るの。だから私たちには青い光がいっぱい見えるんだね！",
    reverseQuestion: "じゃあ、夕焼けの時はお空が何色になるか知ってる？なんで青じゃなくなるんだと思う？",
  },
  "なぜ犬はしっぽを振るの？": {
    simpleAnswer1: "わんちゃんはお話ができないから、しっぽでお話しているんだよ！嬉しい時はブンブン振って「大好き！楽しい！」って言ってるの。",
    simpleAnswer2: "わんちゃんのしっぽは気持ちを伝える魔法の道具なの！嬉しい時は大きく振って、私たちに「楽しいよ！」って教えてくれるんだよ。",
    magicStory: "わんちゃんには魔法のしっぽがあるんだよ。人間はお口で「嬉しい！」って言えるけど、わんちゃんはしっぽでお話しするの。しっぽがブンブン振れると「大好き！遊ぼう！」って言っていて、ゆっくり振ると「ちょっと考え中...」って言ってるんだよ。",
    reverseQuestion: "○○ちゃんは嬉しい時、体のどこが動く？手を振ったり、ジャンプしたりするよね。わんちゃんと似てるかな？",
  },
  "なぜ心臓はドキドキするの？": {
    simpleAnswer1: "心臓さんは、体中に血をお届けするポンプなの！ギュッ、ギュッって動いて、血を送り出してるから、ドキドキって聞こえるんだよ。",
    simpleAnswer2: "心臓さんは体の中の一番働き者なの！ずーっと動いて、栄養や酸素を体中に届けてくれているから、ドキドキって音がするんだよ。",
    magicStory: "心臓さんは体の中の一番働き者なの！朝から夜まで、寝ている時も、ずーっと「ギュッ、パッ、ギュッ、パッ」って動いて、血の中の栄養や酸素を体中にお届けしてるんだよ。走った後にドキドキが速くなるのは、心臓さんが「急いでたくさん届けなきゃ！」って頑張ってるから！",
    reverseQuestion: "走った後と、じっとしている時、どっちがドキドキ速いかな？なんでだと思う？",
  },
  "なぜ葉っぱは緑色なの？": {
    simpleAnswer1: "葉っぱの中には「葉緑体」っていう緑色の粒々がいるの。この粒々がお日様の光を使って、葉っぱのご飯を作ってるんだよ！",
    simpleAnswer2: "葉っぱには「クロロフィル」という緑色の魔法の粉が入っているの。この粉がお日様の光を集めて、木さんのご飯を作ってくれるんだよ！",
    magicStory: "葉っぱの中には「クロロフィルちゃん」という緑色の妖精さんがたくさん住んでいるの。この妖精さんたちは、お日様の光とお水と空気を使って、木さんのご飯を作る魔法使いなんだよ。緑色は妖精さんたちの服の色なの！秋になると妖精さんはお休みするから、違う色が見えてくるんだね。",
    reverseQuestion: "秋になると葉っぱは何色になるか知ってる？なんで緑じゃなくなると思う？",
  },
  "なぜ野菜を食べなきゃいけないの？": {
    simpleAnswer1: "野菜には体を元気にする魔法のパワーがいっぱい入ってるの！大きくなったり、風邪をやっつけたりするために必要なんだよ。",
    simpleAnswer2: "野菜は体の中の小さなヒーローたちのご飯なの！ヒーローたちが元気になると、私たちも元気になれるんだよ。",
    magicStory: "野菜は体の中で働く小さなヒーローたちのご飯なの！にんじんを食べると「目ピカピカマン」が元気になって、目が良く見えるようになるよ。ほうれん草を食べると「筋肉モリモリマン」が強くなる。ヒーローたちにご飯をあげないと、風邪のモンスターに負けちゃうかも！",
    reverseQuestion: "○○ちゃんの好きな野菜は何？その野菜を食べると、体のどこが元気になると思う？",
  },
  "なぜ飛行機は空を飛べるの？": {
    simpleAnswer1: "飛行機の翼は特別な形をしていて、速く進むと翼の上と下で空気の流れが変わるの。そうすると、翼が上にグーンと持ち上げられるんだよ！",
    simpleAnswer2: "飛行機の翼は魔法のすべり台みたいな形なの。風が翼の上と下を通るとき、上の風の方が急いで走るから、飛行機が上に持ち上がるんだよ！",
    magicStory: "飛行機の翼は魔法のすべり台みたいな形なの。飛行機がビューンと走ると、翼の上を通る風さんと下を通る風さんが競争を始めるんだよ。上の風さんの方が急いで走るから、翼の上の空気が薄くなって、飛行機が「よいしょ！」って持ち上がるの。まるで見えない手に持ち上げられているみたいでしょ？",
    reverseQuestion: "手を窓の外に出して、手のひらを上に向けたり下に向けたりすると、どんな感じがするかな？風と手の関係は飛行機と似ているよ！",
  },
}

// デフォルトの回答（登録されていない質問用）
const defaultAnswer: Answer = {
  simpleAnswer1: "それはとってもいい質問だね！一緒に調べてみようか。",
  simpleAnswer2: "すごい発見だね！その答えを一緒に探してみよう。",
  magicStory: "この質問の答えは、きっとどこかに隠れている宝物みたいなものだよ。一緒に冒険して探してみよう！本やインターネットっていう魔法の地図を使えば、きっと見つかるはず。",
  reverseQuestion: "○○ちゃんはどう思う？どんな答えだと思う？想像してみて！",
}

async function getGeminiAnswer(question: string): Promise<Answer> {
  const res = await fetch("/api/gemini", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  })

  const data = (await res.json()) as { answer?: Answer; error?: string }

  if (!res.ok) {
    throw new Error(data.error || "Gemini API request failed")
  }

  return data.answer || defaultAnswer
}

export default function WhyWhyDashboard() {
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null)
  const [currentAnswer, setCurrentAnswer] = useState<Answer | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleQuestionSubmit = async (question: string) => {
    setIsLoading(true)
    setCurrentQuestion(question)
    setCurrentAnswer(null)
    setError(null)

    try {
      const answer = await getGeminiAnswer(question)
      setCurrentAnswer(answer)
    } catch (err) {
      console.error("Error getting answer:", err)
      setError(err instanceof Error ? err.message : "回答の取得に失敗しました")
      // エラー時はデフォルトの回答を表示
      setCurrentAnswer(defaultAnswer)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-lg px-4 py-6">
        {/* ヘッダー */}
        <header className="mb-8 text-center">
          <div className="mb-3 flex items-center justify-center gap-2">
            <Sparkles className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">
              なぜなぜ解決カンペ
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            子供の「なぜ？」に即答できる、パパ・ママの味方
          </p>
        </header>

        {/* 質問入力エリア */}
        <section className="mb-6">
          <QuestionInput onSubmit={handleQuestionSubmit} isLoading={isLoading} />
        </section>

        {/* カテゴリチップ */}
        {!isLoading && !currentAnswer && (
          <section className="mb-6">
            <CategoryChips onSelect={handleQuestionSubmit} />
          </section>
        )}

        {/* エラー表示 */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-medium">エラーが発生しました</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {/* ローディング */}
        {isLoading && <LoadingAnimation />}

        {/* 回答表示 */}
        {currentAnswer && currentQuestion && !isLoading && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <AnswerDisplay answer={currentAnswer} question={currentQuestion} />
          </section>
        )}
      </div>
    </main>
  )
}
