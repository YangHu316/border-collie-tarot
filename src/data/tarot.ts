import cardData from './tarot-images.json'

export interface TarotCard {
  type: 'major' | 'minor'
  nameShort: string
  name: string
  value: string
  valueInt: number
  suit?: string
  element: string
  meaningUp: string
  meaningRev: string
  desc: string
}

// 小阿尔卡纳花色 → 元素
const suitElementMap: Record<string, string> = {
  wands: '火 Fire',
  cups: '水 Water',
  swords: '风 Air',
  pentacles: '土 Earth',
}

// 大阿尔卡纳元素对应（Golden Dawn 体系）
const majorElementMap: Record<string, string> = {
  ar00: '风 Air',      // 愚者
  ar01: '风 Air',      // 魔术师
  ar02: '水 Water',    // 女祭司
  ar03: '土 Earth',    // 女皇
  ar04: '火 Fire',     // 皇帝
  ar05: '土 Earth',    // 教皇
  ar06: '风 Air',      // 恋人
  ar07: '水 Water',    // 战车
  ar08: '火 Fire',     // 力量
  ar09: '土 Earth',    // 隐者
  ar10: '火 Fire',     // 命运之轮
  ar11: '风 Air',      // 正义
  ar12: '水 Water',    // 倒吊人
  ar13: '水 Water',    // 死神
  ar14: '火 Fire',     // 节制
  ar15: '土 Earth',    // 恶魔
  ar16: '火 Fire',     // 塔
  ar17: '风 Air',      // 星星
  ar18: '水 Water',    // 月亮
  ar19: '火 Fire',     // 太阳
  ar20: '火 Fire',     // 审判
  ar21: '土 Earth',    // 世界
}

// 将 JSON 数据映射为 TypeScript 接口
export const tarotDeck: TarotCard[] = cardData.cards.map((card) => {
  const ns = card.name_short
  const suit = (card as Record<string, unknown>).suit as string | undefined

  // 确定元素：大阿尔卡纳用专属映射，小阿尔卡纳用花色映射
  let element: string
  if (card.type === 'major') {
    element = majorElementMap[ns] || '风 Air'
  } else {
    element = suit ? suitElementMap[suit] : '风 Air'
  }

  return {
    type: card.type as 'major' | 'minor',
    nameShort: ns,
    name: card.name,
    value: card.value,
    valueInt: card.value_int,
    suit,
    element,
    meaningUp: card.meaning_up,
    meaningRev: card.meaning_rev,
    desc: card.desc,
  }
})

// 中文牌名映射（大阿尔卡纳）
export const majorArcanaNamesCN: Record<string, string> = {
  'The Fool': '愚者',
  'The Magician': '魔术师',
  'The High Priestess': '女祭司',
  'The Empress': '女皇',
  'The Emperor': '皇帝',
  'The Hierophant': '教皇',
  'The Lovers': '恋人',
  'The Chariot': '战车',
  'Fortitude': '力量',
  'The Hermit': '隐者',
  'Wheel Of Fortune': '命运之轮',
  'Justice': '正义',
  'The Hanged Man': '倒吊人',
  'Death': '死神',
  'Temperance': '节制',
  'The Devil': '恶魔',
  'The Tower': '塔',
  'The Star': '星星',
  'The Moon': '月亮',
  'The Sun': '太阳',
  'The Last Judgment': '审判',
  'The World': '世界',
}

// 花色中文映射
const suitNamesCN: Record<string, string> = {
  'Wands': '权杖',
  'Cups': '圣杯',
  'Pentacles': '星币',
  'Swords': '宝剑',
}

const valueNamesCN: Record<string, string> = {
  'Page': '侍从',
  'Knight': '骑士',
  'Queen': '王后',
  'King': '国王',
  'Ace': '王牌',
}

/**
 * 获取卡牌中文名
 */
export function getCardNameCN(card: TarotCard): string {
  if (card.type === 'major') {
    return majorArcanaNamesCN[card.name] || card.name
  }

  const match = card.name.match(/^(.+?) of (.+)$/)
  if (match) {
    const [, value, suit] = match
    const suitCN = suitNamesCN[suit] || suit
    const valueCN = valueNamesCN[value] || value
    const numMap: Record<string, string> = {
      'Two': '二', 'Three': '三', 'Four': '四', 'Five': '五',
      'Six': '六', 'Seven': '七', 'Eight': '八', 'Nine': '九', 'Ten': '十',
    }
    const displayValue = numMap[value] || valueCN
    return `${suitCN}${displayValue}`
  }

  return card.name
}

/**
 * 获取元素 emoji
 */
export function getElementEmoji(element: string): string {
  if (element.startsWith('火')) return '🔥'
  if (element.startsWith('水')) return '💧'
  if (element.startsWith('风')) return '🌬'
  if (element.startsWith('土')) return '🪨'
  return '✦'
}
