export interface Spread {
  id: string
  name: string
  description: string
  cardCount: number
  positions: string[]
  promptTemplate: string
}

export const SPREADS: Spread[] = [
  {
    id: 'timeline',
    name: '时间线',
    description: '过去 · 现在 · 未来',
    cardCount: 3,
    positions: ['过去', '现状', '未来'],
    promptTemplate: `【牌阵】：时间线阵（过去 / 现状 / 未来）
解读逻辑：过去=问题的根源/前因，现状=当下困境/状态，未来=趋势/走向。三张牌构成一条因果时间链。`,
  },
  {
    id: 'yesno',
    name: '是非决断',
    description: '该 or 不该？',
    cardCount: 3,
    positions: ['倾向「是」的力量', '倾向「否」的力量', '最终建议'],
    promptTemplate: `【牌阵】：是非决断阵（Yes / No / Advice）
解读逻辑：第一张代表支持"做"的力量，第二张代表支持"不做"的阻力，第三张给出宇宙的倾向性建议。像天平一样对比正反力量，最终给出一个模糊但有倾向的判断。`,
  },
  {
    id: 'relationship',
    name: '关系镜像',
    description: '你 · 对方 · 关系走向',
    cardCount: 3,
    positions: ['你的状态', '对方的状态', '关系走向'],
    promptTemplate: `【牌阵】：关系镜像阵（Self / Other / Relationship）
解读逻辑：第一张映射提问者当前的心理/能量状态，第二张映射对方（可能是恋人/朋友/同事）的状态，第三张揭示两人之间的张力或走向。像照镜子一样让双方的潜意识面对面。`,
  },
  {
    id: 'crossroads',
    name: '十字路口',
    description: '处境 · A · B · 内心',
    cardCount: 4,
    positions: ['当前处境', '选择A的未来', '选择B的未来', '内心真实倾向'],
    promptTemplate: `【牌阵】：十字路口阵（Situation / Path A / Path B / True Self）
解读逻辑：第一张描述当前困境，第二张展示选A的可能结果，第三张展示选B的可能结果，第四张揭示提问者内心深处其实已经做出的选择。最后一张是巴纳姆效应的高潮——让人觉得"对，我果然本来就想要X"。`,
  },
  {
    id: 'single',
    name: '每日一牌',
    description: '今天的宇宙信号',
    cardCount: 1,
    positions: ['今日能量'],
    promptTemplate: `【牌阵】：每日一牌（Daily Draw）
解读逻辑：只有一张牌，需要把所有解读浓缩到这一张上。深度挖掘牌面细节，多角度映射到用户的日常生活。短而精准，像一条来自宇宙的短信。`,
  },
]

interface Props {
  current: Spread
  onChange: (spread: Spread) => void
  disabled: boolean
}

export default function SpreadSelector({ current, onChange, disabled }: Props) {
  return (
    <div className="w-full max-w-lg mx-auto mb-6 animate-fade-in relative z-10">
      <div className="flex justify-center gap-1">
        {SPREADS.map((s) => (
          <button
            key={s.id}
            onClick={() => onChange(s)}
            disabled={disabled}
            className={`relative px-4 py-2 rounded-full text-[12px] transition-all duration-300
              ${current.id === s.id
                ? 'text-gray-100 glass'
                : 'text-gray-500 hover:text-gray-300'
              }
              disabled:opacity-30 disabled:cursor-not-allowed
            `}
          >
            {s.name}
            {current.id === s.id && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-purple-400/60" />
            )}
          </button>
        ))}
      </div>
      <p className="text-center text-[11px] text-gray-600 mt-3 tracking-wide">
        {current.description}
      </p>
    </div>
  )
}
