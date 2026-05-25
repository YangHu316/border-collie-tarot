import { useState, useCallback, useRef, memo } from 'react'
import Header from './components/Header'
import QuestionInput from './components/QuestionInput'
import NumberPicker from './components/NumberPicker'
import CardDisplay from './components/CardDisplay'
import Reading from './components/Reading'
import SpreadSelector, { Spread, SPREADS } from './components/SpreadSelector'
import { drawCards, validateNumbers, DrawnCard } from './utils/draw'
import { streamReading } from './utils/api'

// memo 包裹 CardDisplay，避免 readingText 变化时重新渲染卡牌
const MemoizedCardDisplay = memo(CardDisplay)

function App() {
  const [spread, setSpread] = useState<Spread>(SPREADS[0])
  const [question, setQuestion] = useState('')
  const [cards, setCards] = useState<DrawnCard[]>([])
  const [drawId, setDrawId] = useState(0) // 每次抽牌递增，作为 key
  const [readingText, setReadingText] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const readingRef = useRef('')

  const handleSubmitNumbers = useCallback(async (input: string) => {
    const validation = validateNumbers(input, spread.cardCount)
    if (!validation.valid) {
      setValidationError(validation.error || '输入无效')
      return
    }
    setValidationError(null)

    // 重置
    setError(null)
    setReadingText('')
    readingRef.current = ''
    setIsStreaming(true)

    // 随机抽牌
    const drawnCards = drawCards(spread.cardCount, spread.positions)
    setCards(drawnCards)
    setDrawId(prev => prev + 1)

    // 流式解读
    await streamReading(drawnCards, question, spread, {
      onChunk: (chunk) => {
        readingRef.current += chunk
        setReadingText(readingRef.current)
      },
      onDone: () => {
        setIsStreaming(false)
      },
      onError: (err) => {
        setError(err.message)
        setIsStreaming(false)
      },
    })
  }, [question, spread])

  return (
    <div className="min-h-screen flex flex-col items-center px-4 pb-16 relative overflow-hidden">
      {/* 背景动态光斑 */}
      <div className="ambient-glow" />

      <Header />

      <main className="w-full max-w-3xl flex flex-col items-center">
        <SpreadSelector
          current={spread}
          onChange={setSpread}
          disabled={isStreaming}
        />

        <QuestionInput
          question={question}
          setQuestion={setQuestion}
          disabled={isStreaming}
        />

        <NumberPicker
          onSubmit={handleSubmitNumbers}
          loading={isStreaming}
          validationError={validationError}
          cardCount={spread.cardCount}
        />

        <MemoizedCardDisplay cards={cards} key={drawId} />

        <Reading
          text={readingText}
          isStreaming={isStreaming}
          error={error}
        />
      </main>

      <footer className="mt-auto pt-12 text-center relative z-10">
        <p className="text-[10px] text-gray-700/60 tracking-wider font-body">
          边牧塔罗 · 巴纳姆效应验证 · 仅供娱乐
        </p>
      </footer>
    </div>
  )
}

export default App
