import { useState } from 'react'

interface Props {
  onSubmit: (input: string) => void
  loading: boolean
  validationError: string | null
  cardCount: number
}

export default function NumberPicker({ onSubmit, loading, validationError, cardCount }: Props) {
  const [input, setInput] = useState('')

  const handleSubmit = () => { onSubmit(input) }
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading) handleSubmit()
  }

  return (
    <div className="w-full max-w-md mx-auto mb-10 animate-fade-in relative z-10">
      <p className="text-center text-[13px] text-gray-500 mb-4 font-body">
        凭直觉说出 <span className="text-gray-200 font-medium">{cardCount}</span> 个数字
        <span className="text-gray-700 ml-1.5">( 1 ~ 78 )</span>
      </p>

      <div className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          placeholder={cardCount === 1 ? '42' : cardCount === 4 ? '7, 23, 56, 11' : '7, 23, 56'}
          className="flex-1 px-5 py-3.5 rounded-2xl glass
            text-center text-lg text-gray-100 placeholder-gray-700 outline-none font-mono tracking-[0.2em]
            focus:ring-1 focus:ring-purple-700/20
            transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !input.trim()}
          className={`
            px-7 py-3.5 rounded-2xl text-[13px] font-medium shrink-0
            transition-all duration-300 transform
            ${!input.trim()
              ? 'glass text-gray-700 cursor-not-allowed'
              : loading
                ? 'glass text-purple-300/50 cursor-wait scale-95'
                : 'glass text-gray-100 hover:scale-[1.03] active:scale-95 hover:shadow-[0_0_20px_rgba(100,60,160,0.15)]'
            }
          `}
        >
          {loading ? (
            <svg className="animate-spin h-4 w-4 mx-auto text-purple-300/60" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            '揭牌'
          )}
        </button>
      </div>

      {validationError && (
        <p className="mt-3 text-[12px] text-rose-400/70 text-center animate-fade-in font-body">
          {validationError}
        </p>
      )}
    </div>
  )
}
