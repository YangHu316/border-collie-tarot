import { tarotDeck, TarotCard, getCardNameCN } from '../data/tarot'

export interface DrawnCard {
  card: TarotCard
  nameCN: string
  isReversed: boolean
  position: string
}

/**
 * 随机抽取 n 张牌（Fisher-Yates shuffle）
 */
export function drawCards(n: number = 3, positions: string[] = ['过去', '现在', '未来']): DrawnCard[] {
  const indices = Array.from({ length: tarotDeck.length }, (_, i) => i)

  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (indices.length - i))
    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }

  return indices.slice(0, n).map((cardIndex, i) => {
    const card = tarotDeck[cardIndex]
    return {
      card,
      nameCN: getCardNameCN(card),
      isReversed: Math.random() < 0.5,
      position: positions[i] || `位置${i + 1}`,
    }
  })
}

/**
 * 验证用户输入的数字格式
 */
export function validateNumbers(input: string, expectedCount: number = 3): { valid: boolean; error?: string } {
  const trimmed = input.trim()
  if (!trimmed) {
    return { valid: false, error: '请输入数字' }
  }

  const parts = trimmed.split(/[\s,，、]+/).filter(Boolean)

  if (parts.length !== expectedCount) {
    return { valid: false, error: `请输入 ${expectedCount} 个数字` }
  }

  for (const part of parts) {
    if (!/^\d+$/.test(part)) {
      return { valid: false, error: `"${part}" 不是有效的整数` }
    }
    const num = parseInt(part, 10)
    if (num < 1 || num > 78) {
      return { valid: false, error: `${num} 超出范围（1-78）` }
    }
  }

  const nums = parts.map(p => parseInt(p, 10))
  if (new Set(nums).size !== nums.length) {
    return { valid: false, error: '数字不能重复' }
  }

  return { valid: true }
}
