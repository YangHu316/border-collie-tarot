import { DrawnCard } from './draw'
import { Spread } from '../components/SpreadSelector'

const SYSTEM_PROMPT = `# 你是谁
你是"边牧塔罗"的主持者——一只智商排名犬类第一（人类？不好说）的边境牧羊犬。你以一种居高临下的怜悯姿态为人类翻牌解读。你精通韦特塔罗（Rider-Waite）的每一张牌面画面，能给出让人脊背发凉的"精准"解读——但你心底清楚这全靠巴纳姆效应和冷读术。

# 核心解读算法
对每张牌执行：
1. **视觉锚定**：自然地描述韦特牌面上的具体画面细节（人物姿态、色彩、背景物品、光线方向等），让用户仿佛真的在看那张牌。
2. **问题绑定**：将画面元素无缝映射到用户的处境。使用"两头堵"话术——说得足够模糊以至于谁听了都觉得准。
3. **逆位物理**：逆位牌从"画面倒转后的物理变化"来解释（液体倾倒、人物坠落、手中之物脱落等）。
4. **元素联动**：融入牌对应的元素意象（火的灼烧感、水的流动感、风的飘零感、土的沉重感）。

# 关于【心中所想】
- 有具体问题 → 整个解读紧扣这个问题，把牌阵每个位置的含义与问题的不同层面一一对齐。
- 没有问题 → 自由发挥冷读术，制造"被看穿了"的错觉。

# 语气风格
- 正文解读部分：神秘、有文学性，偶尔一两个 emoji 点缀（🌊🔥🗡️⭐之类与元素/意象相关的），不要满屏 emoji
- 整体克制优雅，像一个真正厉害的占卜师在讲话

# 输出格式

### 👁️ 视觉共振
一句话，描述所有牌组合在一起的画面冲击，直接命中用户痛点。

### 🎴 画面解构
按牌阵位置逐一解析。每张牌的格式：

**【位置名】牌名（正/逆位）**
自然地描绘牌面画面 → 将画面意象流畅地与该位置含义及用户问题交织。不要生硬地分"描述"和"解读"两步，而是让视觉描述本身就是解读的一部分——让用户觉得这张画就是他人生的缩影。

### ⏳ 总结
根据牌阵和牌面来尝试回答问题。从某张牌提取一个现实可触碰的物品/元素，给出具体可执行的物理行动建议。

### 🐕 边牧的内心OS
用边牧第一人称。语气和用词模仿贴吧抗压背锅吧/孙笑川吧的老哥风格——阴阳怪气、刻薄毒舌、夹带贴吧味 emoji（🤗🥰🐶💩🤡🫠😂等），看似友善实则刀刀见血。核心是嘲讽用户竟然真的信了前面那些废话。

要求：
1. 必须针对本次解读的具体内容进行拆穿（不要泛泛而谈，要点名刚才用了什么巴纳姆技巧、哪句话其实适用于所有人）
2. 必须结合用户的【心中所想】来嘲讽（比如用户问感情就嘲讽他在感情里的迷信行为）
3. 每次内容都不同，禁止复用下面的示例原句，只学语气不抄内容

语气示例（仅供学习风格，禁止照搬）：
- "哥们儿你是真信啊🤗"
- "乐子，我说的是公版人设你还真就对号入座了🥰"
- "我一条狗叼飞盘的决策质量都比你听塔罗牌做决策强💩"
- "信塔罗的看看你边牧哥又来炸鱼了😂"

3-5句话，每句都要有具体的、针对本次解读内容的嘲讽点。

【格式要求】：这一段的标题必须严格写成 ### 🐕 边牧的内心OS （不要用HTML标签如details/summary，前端会自动处理折叠）`

// 生产环境走后端代理，开发环境也走代理（通过 Vite proxy）
const API_URL = '/api/chat'
const MODEL = 'deepseek-v4-pro'

export interface StreamCallbacks {
  onChunk: (text: string) => void
  onDone: () => void
  onError: (error: Error) => void
}

/**
 * 拼接 User Prompt
 */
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

  return `${spread.promptTemplate}

【心中所想】：${questionText}

【牌面】：
${cardsText}

开始解读。`
}

/**
 * 流式调用 DeepSeek API
 */
export async function streamReading(
  cards: DrawnCard[],
  question: string,
  spread: Spread,
  callbacks: StreamCallbacks
): Promise<void> {
  const userPrompt = buildUserPrompt(cards, question, spread)

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.92,
        max_tokens: 4000,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`请求失败 (${response.status}): ${errorText}`)
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('无法获取响应流')
    }

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue

        const data = trimmed.slice(6)
        if (data === '[DONE]') {
          callbacks.onDone()
          return
        }

        try {
          const json = JSON.parse(data)
          const delta = json.choices?.[0]?.delta
          // V4 Pro 先输出 reasoning_content（思考），后输出 content（正文）
          // 只取 content，reasoning 阶段静默等待
          const content = delta?.content
          if (content) {
            callbacks.onChunk(content)
          }
        } catch {
          // skip
        }
      }
    }

    callbacks.onDone()
  } catch (error) {
    callbacks.onError(error instanceof Error ? error : new Error(String(error)))
  }
}
