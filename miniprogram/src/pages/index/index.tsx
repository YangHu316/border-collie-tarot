import { View, Text, Image, Input, Textarea } from '@tarojs/components'
import { useState, useCallback, useRef } from 'react'
import Taro from '@tarojs/taro'
import { drawCards, validateNumbers, DrawnCard } from '../../utils/draw'
import { getReading, typeWriter } from '../../utils/api'
import { SPREADS, Spread } from '../../components/SpreadSelector'
import './index.scss'

export default function Index() {
  const [spread, setSpread] = useState<Spread>(SPREADS[0])
  const [question, setQuestion] = useState('')
  const [input, setInput] = useState('')
  const [cards, setCards] = useState<DrawnCard[]>([])
  const [readingText, setReadingText] = useState('')
  const [loading, setLoading] = useState(false)
  const [flippedCards, setFlippedCards] = useState<number[]>([])
  const cancelRef = useRef<(() => void) | null>(null)

  const handleSubmit = useCallback(async () => {
    const validation = validateNumbers(input, spread.cardCount)
    if (!validation.valid) {
      Taro.showToast({ title: validation.error || '输入有误', icon: 'none' })
      return
    }

    // 重置
    setLoading(true)
    setReadingText('')
    setFlippedCards([])
    if (cancelRef.current) cancelRef.current()

    // 抽牌
    const drawnCards = drawCards(spread.cardCount, spread.positions)
    setCards(drawnCards)

    // 依次翻牌动画
    for (let i = 0; i < drawnCards.length; i++) {
      await new Promise(r => setTimeout(r, 500))
      setFlippedCards(prev => [...prev, i])
    }

    // 请求解读（非流式，等完整返回）
    try {
      const fullText = await getReading(drawnCards, question, spread)
      // 逐字打字机动画
      cancelRef.current = typeWriter(fullText, setReadingText, () => {
        setLoading(false)
      })
    } catch (err: any) {
      Taro.showToast({ title: err.message || '请求失败', icon: 'none' })
      setLoading(false)
    }
  }, [input, question, spread])

  return (
    <View className="page">
      {/* Header */}
      <View className="header">
        <Image className="avatar" src="/assets/collie.jpg" mode="aspectFill" />
        <Text className="title">边牧塔罗</Text>
        <Text className="subtitle">犬类智商天花板，勉为其难替你翻牌</Text>
      </View>

      {/* 牌阵选择 */}
      <View className="spread-selector">
        {SPREADS.map(s => (
          <View
            key={s.id}
            className={`spread-btn ${spread.id === s.id ? 'active' : ''}`}
            onClick={() => !loading && setSpread(s)}
          >
            <Text>{s.name}</Text>
          </View>
        ))}
      </View>

      {/* 问题输入 */}
      <Textarea
        className="question-input glass"
        placeholder="闭眼，把困扰你的事情写在这里..."
        value={question}
        onInput={e => setQuestion(e.detail.value)}
        disabled={loading}
        maxlength={200}
      />

      {/* 数字输入 */}
      <View className="number-section">
        <Text className="hint">凭直觉说出 {spread.cardCount} 个数字 (1~78)</Text>
        <View className="number-row">
          <Input
            className="number-input glass"
            placeholder={spread.cardCount === 1 ? '42' : '7, 23, 56'}
            value={input}
            onInput={e => setInput(e.detail.value)}
            disabled={loading}
          />
          <View className={`submit-btn glass ${loading ? 'disabled' : ''}`} onClick={handleSubmit}>
            <Text>{loading ? '...' : '揭牌'}</Text>
          </View>
        </View>
      </View>

      {/* 卡牌展示 */}
      {cards.length > 0 && (
        <View className="cards-row">
          {cards.map((drawn, i) => (
            <View key={i} className={`card-item ${flippedCards.includes(i) ? 'flipped' : ''}`}>
              <View className="card-inner">
                <View className="card-back">
                  <Text className="back-icon">🐕</Text>
                </View>
                <View className="card-front">
                  <Image
                    className={`card-img ${drawn.isReversed ? 'reversed' : ''}`}
                    src={`https://images.weserv.nl/?url=commons.wikimedia.org/wiki/Special:FilePath/${getCardFileName(drawn)}&w=200&q=75`}
                    mode="aspectFill"
                  />
                </View>
              </View>
              {flippedCards.includes(i) && (
                <View className="card-info">
                  <Text className="position">{drawn.position}</Text>
                  <Text className="card-name">{drawn.nameCN}</Text>
                  <Text className="orientation">{drawn.isReversed ? '逆位' : '正位'}</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {/* 解读区 */}
      {readingText && (
        <View className="reading glass">
          <Text className="reading-text">{readingText}</Text>
        </View>
      )}
    </View>
  )
}

// 辅助函数（从 Web 版复用）
function getCardFileName(drawn: DrawnCard): string {
  const ns = drawn.card.nameShort
  const majorFiles: Record<string, string> = {
    ar00: 'RWS_Tarot_00_Fool.jpg', ar01: 'RWS_Tarot_01_Magician.jpg',
    ar02: 'RWS_Tarot_02_High_Priestess.jpg', ar03: 'RWS_Tarot_03_Empress.jpg',
    ar04: 'RWS_Tarot_04_Emperor.jpg', ar05: 'RWS_Tarot_05_Hierophant.jpg',
    ar06: 'RWS_Tarot_06_Lovers.jpg', ar07: 'RWS_Tarot_07_Chariot.jpg',
    ar08: 'RWS_Tarot_08_Strength.jpg', ar09: 'RWS_Tarot_09_Hermit.jpg',
    ar10: 'RWS_Tarot_10_Wheel_of_Fortune.jpg', ar11: 'RWS_Tarot_11_Justice.jpg',
    ar12: 'RWS_Tarot_12_Hanged_Man.jpg', ar13: 'RWS_Tarot_13_Death.jpg',
    ar14: 'RWS_Tarot_14_Temperance.jpg', ar15: 'RWS_Tarot_15_Devil.jpg',
    ar16: 'RWS_Tarot_16_Tower.jpg', ar17: 'RWS_Tarot_17_Star.jpg',
    ar18: 'RWS_Tarot_18_Moon.jpg', ar19: 'RWS_Tarot_19_Sun.jpg',
    ar20: 'RWS_Tarot_20_Judgement.jpg', ar21: 'RWS_Tarot_21_World.jpg',
  }
  if (majorFiles[ns]) return majorFiles[ns]
  const suitMap: Record<string, string> = { wa: 'Wands', cu: 'Cups', sw: 'Swords', pe: 'Pents' }
  const suffixMap: Record<string, string> = { ac: '01', pa: '11', kn: '12', qu: '13', ki: '14' }
  const suit = suitMap[ns.slice(0, 2)] || ''
  const num = suffixMap[ns.slice(2)] || ns.slice(2)
  return `${suit}${num}.jpg`
}
