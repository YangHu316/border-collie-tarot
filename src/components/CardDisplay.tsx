import { DrawnCard } from '../utils/draw'
import { getCardImageUrl } from '../data/cardImages'
import { getElementEmoji } from '../data/tarot'
import { useState, useEffect, useRef } from 'react'

interface Props {
  cards: DrawnCard[]
}

function CardItem({ drawn, index, shouldFlip }: { drawn: DrawnCard; index: number; shouldFlip: boolean }) {
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const [phase, setPhase] = useState<'back' | 'flipping' | 'front'>('back')
  const [imgSrc, setImgSrc] = useState(getCardImageUrl(drawn.card.nameShort))
  const retryCount = useRef(0)

  const handleLoad = () => setImgStatus('loaded')

  const handleError = () => {
    // 自动重试2次
    if (retryCount.current < 2) {
      retryCount.current++
      setImgSrc(getCardImageUrl(drawn.card.nameShort) + `?retry=${retryCount.current}`)
    } else {
      setImgStatus('error')
    }
  }

  const handleManualRetry = () => {
    retryCount.current = 0
    setImgStatus('loading')
    setImgSrc(getCardImageUrl(drawn.card.nameShort) + `?t=${Date.now()}`)
  }

  // 图片加载完成 或 确认失败后，轮到该翻时翻
  const ready = imgStatus === 'loaded' || imgStatus === 'error'

  useEffect(() => {
    if (shouldFlip && ready && phase === 'back') {
      setPhase('flipping')
      setTimeout(() => setPhase('front'), 350)
    }
  }, [shouldFlip, ready, phase])

  return (
    <div
      className="w-full md:w-56 animate-slide-up"
      style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'both' }}
    >
      <div className="relative aspect-[2/3.2] rounded-2xl overflow-hidden">
        {/* 牌背 */}
        <div
          className={`absolute inset-0 rounded-2xl card-back-design flex items-center justify-center transition-all duration-[350ms] ease-in
            ${phase === 'back' ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0 pointer-events-none'}
          `}
        >
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full border border-purple-800/30 flex items-center justify-center">
              <span className="text-xl opacity-50">🐕</span>
            </div>
            <div className="text-[9px] text-purple-400/30 tracking-[0.3em] uppercase">BCT</div>
          </div>
        </div>

        {/* 牌面 */}
        <div
          className={`absolute inset-0 rounded-2xl overflow-hidden transition-all duration-[350ms] ease-out
            ${phase === 'front' ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'}
          `}
        >
          {imgStatus === 'loaded' ? (
            <div className={`w-full h-full ${drawn.isReversed ? 'rotate-180' : ''}`}>
              <img
                src={imgSrc}
                alt={drawn.nameCN}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            /* Fallback 卡面：加载失败时显示（不旋转，按钮可点） */
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#1a1028] to-[#0a0a14]">
              <div className="text-4xl mb-4">{getElementEmoji(drawn.card.element)}</div>
              <p className="text-sm font-serif text-gray-200 tracking-wide">{drawn.nameCN}</p>
              <p className="text-[10px] text-gray-500 mt-1">{drawn.card.name}</p>
              <p className={`text-[10px] mt-2 ${drawn.isReversed ? 'text-rose-400/60' : 'text-emerald-400/60'}`}>
                {drawn.isReversed ? '逆位' : '正位'}
              </p>
              <button
                onClick={handleManualRetry}
                className="mt-4 px-3 py-1.5 rounded-lg text-[11px] text-gray-400 border border-gray-700 hover:border-purple-700 hover:text-gray-200 active:scale-95 transition-all"
              >
                重新加载图片
              </button>
            </div>
          )}
        </div>

        {/* 隐藏的 img 用于加载检测（不显示，纯触发 onLoad/onError） */}
        {imgStatus === 'loading' && (
          <img
            src={imgSrc}
            onLoad={handleLoad}
            onError={handleError}
            className="absolute w-0 h-0 opacity-0 pointer-events-none"
            aria-hidden="true"
          />
        )}
      </div>

      {/* 信息区 */}
      <div
        className={`mt-4 text-center transition-all duration-500 ${phase === 'front' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
        style={{ transitionDelay: phase === 'front' ? '200ms' : '0ms' }}
      >
        <div className="flex items-center justify-center gap-3 mb-2.5">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-gray-700" />
          <span className="text-[10px] text-gray-400 tracking-wider uppercase">{drawn.position}</span>
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-gray-700" />
        </div>
        <p className="font-serif text-lg font-semibold text-gray-50 tracking-wide">{drawn.nameCN}</p>
        <p className="text-[11px] text-gray-500 mt-1">{drawn.card.name}</p>
        <div className="flex justify-center items-center gap-2.5 mt-3">
          <span className={`text-[11px] px-2.5 py-0.5 rounded-full ${drawn.isReversed ? 'bg-rose-950/30 text-rose-300/70' : 'bg-emerald-950/30 text-emerald-300/70'}`}>
            {drawn.isReversed ? '逆位' : '正位'}
          </span>
          <span className="text-[10px] text-gray-600">{getElementEmoji(drawn.card.element)} {drawn.card.element}</span>
        </div>
      </div>
    </div>
  )
}

export default function CardDisplay({ cards }: Props) {
  const [flipIndex, setFlipIndex] = useState(-1)
  const mountedRef = useRef(true)
  const startedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    startedRef.current = false
    setFlipIndex(-1)

    if (cards.length === 0) return

    const startFlipSequence = () => {
      if (startedRef.current) return
      startedRef.current = true

      let i = 0
      const flipNext = () => {
        if (!mountedRef.current || i >= cards.length) return
        setFlipIndex(i)
        i++
        if (i < cards.length) {
          setTimeout(flipNext, 600)
        }
      }
      setTimeout(flipNext, 500)
    }

    setTimeout(startFlipSequence, 800)

    return () => { mountedRef.current = false }
  }, [cards])

  if (cards.length === 0) return null

  return (
    <div className="flex flex-col md:flex-row justify-center items-start gap-8 mb-12 px-4 relative z-10">
      {cards.map((drawn, index) => (
        <CardItem
          key={`${drawn.card.nameShort}-${index}`}
          drawn={drawn}
          index={index}
          shouldFlip={flipIndex >= index}
        />
      ))}
    </div>
  )
}
