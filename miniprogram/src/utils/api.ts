/**
 * 小程序版 API 调用
 * 区别：小程序不支持 SSE 流式，改为请求完整响应 + 前端逐字动画
 */
import Taro from '@tarojs/taro'
import { DrawnCard } from './draw'
import { Spread } from '../components/SpreadSelector'

// 域名生效后改为你的真实域名
const BASE_URL = 'https://bianmu.asia'

const SYSTEM_PROMPT = `（同 Web 版的 System Prompt，此处省略，部署时从 Web 版复制）`

export function buildUserPrompt(cards: DrawnCard[], question: string, spread: Spread): string {
  const questionText = question.trim() || '（未指定具体问题，请自由冷读）'
  const cardsText = cards
    .map(({ nameCN, card, isReversed, position }) => {
      const orientation = isReversed ? '逆位' : '正位'
      const meaning = isReversed ? card.meaningRev : card.meaningUp
      const elementInfo = card.element ? ` | 元素：${card.element}` : ''
      return `【${position}】${nameCN}（${card.name}）— ${orientation}${elementInfo}
  关键词：${meaning}
  韦特牌面：${card.desc}`
    })
    .join('\n\n')

  return `${spread.promptTemplate}\n\n【心中所想】：${questionText}\n\n【牌面】：\n${cardsText}\n\n开始解读。`
}

/**
 * 小程序版：非流式请求，返回完整文本
 * 前端自行做逐字动画
 */
export async function getReading(
  cards: DrawnCard[],
  question: string,
  spread: Spread
): Promise<string> {
  const userPrompt = buildUserPrompt(cards, question, spread)

  const res = await Taro.request({
    url: `${BASE_URL}/api/chat`,
    method: 'POST',
    header: { 'Content-Type': 'application/json' },
    data: {
      model: 'deepseek-v4-pro',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.92,
      max_tokens: 4000,
      stream: false, // 小程序用非流式
    },
  })

  if (res.statusCode !== 200) {
    throw new Error(`请求失败: ${res.statusCode}`)
  }

  // 非流式返回的是完整的 JSON
  return res.data.choices?.[0]?.message?.content || '解读失败'
}

/**
 * 逐字动画工具
 */
export function typeWriter(
  fullText: string,
  onUpdate: (text: string) => void,
  onDone: () => void,
  speed: number = 30 // 每字 30ms
) {
  let i = 0
  const timer = setInterval(() => {
    i++
    onUpdate(fullText.slice(0, i))
    if (i >= fullText.length) {
      clearInterval(timer)
      onDone()
    }
  }, speed)
  return () => clearInterval(timer) // 返回取消函数
}
