import Markdown from 'react-markdown'
import { useState, useMemo } from 'react'

interface Props {
  text: string
  isStreaming: boolean
  error: string | null
}

function splitCollieSection(text: string): { main: string; collie: string | null } {
  const detailsMatch = text.match(/<details[^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/)
  if (detailsMatch && detailsMatch.index !== undefined) {
    const main = text.slice(0, detailsMatch.index).trimEnd()
    const collie = detailsMatch[2].trim()
    if (collie.length > 0) return { main, collie }
  }

  const patterns = [
    /#{1,4}\s*🐕[^\n]*/,
    /\*{0,2}🐕[^*\n]*\*{0,2}/,
    /#{1,4}\s*边牧的?内心[^\n]*/,
    /#{1,4}\s*边牧的?话[^\n]*/,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match && match.index !== undefined) {
      const main = text.slice(0, match.index).trimEnd()
      const collie = text.slice(match.index + match[0].length).trim()
      if (collie.length > 0) return { main, collie }
    }
  }

  return { main: text, collie: null }
}

export default function Reading({ text, isStreaming, error }: Props) {
  const [collieOpen, setCollieOpen] = useState(false)
  const { main, collie } = useMemo(() => splitCollieSection(text), [text])

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto px-4 mb-8 animate-fade-in relative z-10">
        <div className="p-5 rounded-2xl glass border-rose-900/20">
          <p className="text-rose-300/80 text-sm font-body">出了点问题：{error}</p>
        </div>
      </div>
    )
  }

  if (!text && !isStreaming) return null

  return (
    <div className="w-full max-w-2xl mx-auto px-4 mb-8 animate-fade-in relative z-10">
      <div className="rounded-3xl glass overflow-hidden">
        {/* 顶部装饰光条 */}
        <div className="h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />

        <div className="p-7 md:p-9">
          {/* 标题 */}
          <div className="flex items-center gap-3 mb-6 pb-5 border-b border-white/[0.03]">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400/50" />
            <h3 className="text-[13px] font-medium text-gray-400 tracking-wider font-body">
              命运架构师的解读
            </h3>
            {isStreaming && (
              <span className="flex gap-1 ml-auto">
                <span className="w-1 h-1 bg-purple-400/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 bg-purple-400/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 bg-purple-400/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            )}
          </div>

          {/* 等待首 token */}
          {isStreaming && !text && (
            <div className="flex items-center gap-2.5 text-[13px] text-gray-500 py-6 font-body">
              <svg className="animate-spin h-3.5 w-3.5 text-purple-400/50" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              边牧正在凝视你的牌面...
            </div>
          )}

          {/* 主体 */}
          {main && (
            <div className={`reading-content font-body ${isStreaming && !collie ? 'typing-cursor' : ''}`}>
              <Markdown
                components={{
                  h3: ({ children }) => (
                    <h3 className="text-[15px] font-semibold text-gray-100 mt-8 mb-3 first:mt-0 font-serif tracking-wide">{children}</h3>
                  ),
                  h4: ({ children }) => (
                    <h4 className="text-[14px] font-semibold text-gray-200 mt-5 mb-2 font-serif">{children}</h4>
                  ),
                  p: ({ children }) => (
                    <p className="text-[15px] leading-[2] text-gray-300/85 mb-4 last:mb-0">{children}</p>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-gray-50">{children}</strong>
                  ),
                  em: ({ children }) => (
                    <em className="text-purple-300/60 not-italic">{children}</em>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-2 border-purple-700/30 pl-4 my-4 text-gray-400/80 italic text-[14px]">{children}</blockquote>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside space-y-1.5 my-4 text-gray-300/85 text-[14px]">{children}</ul>
                  ),
                  hr: () => <div className="divider my-6" />,
                }}
              >
                {main}
              </Markdown>
            </div>
          )}

          {/* 🐕 边牧内心OS */}
          {collie && !isStreaming && (
            <div className="mt-8 pt-5 border-t border-white/[0.03]">
              <button
                onClick={() => setCollieOpen(!collieOpen)}
                className="flex items-center gap-2.5 text-[12px] text-gray-500 hover:text-gray-300 transition-colors group w-full text-left py-1"
              >
                <span className="text-base">🐕</span>
                <span className="font-medium font-body">边牧的内心OS</span>
                <span className="text-[10px] text-gray-700 group-hover:text-gray-500 transition-colors">
                  {collieOpen ? '收起' : '（点击展开，后果自负）'}
                </span>
                <span className={`ml-auto text-gray-700 transition-transform duration-200 text-[10px] ${collieOpen ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </button>

              <div className={`overflow-hidden transition-all duration-400 ease-out ${collieOpen ? 'max-h-[600px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                <div className="p-5 rounded-2xl bg-[#050509] border border-dashed border-purple-900/20">
                  <Markdown
                    components={{
                      p: ({ children }) => (
                        <p className="text-[13px] leading-[1.9] text-gray-500/80 italic mb-2.5 last:mb-0 font-body">{children}</p>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-medium text-gray-400 not-italic">{children}</strong>
                      ),
                    }}
                  >
                    {collie}
                  </Markdown>
                </div>
              </div>
            </div>
          )}

          {collie && isStreaming && (
            <div className="mt-6 pt-4 border-t border-white/[0.03]">
              <p className="text-[12px] text-gray-600 flex items-center gap-2 font-body">
                <span>🐕</span> 边牧正在组织毒舌...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
