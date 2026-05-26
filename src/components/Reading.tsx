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
                    <p className="text-[15px] leading-[2] text-gray-100 mb-4 last:mb-0">{children}</p>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-white">{children}</strong>
                  ),
                  em: ({ children }) => (
                    <em className="text-purple-200 not-italic">{children}</em>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-2 border-purple-700/30 pl-4 my-4 text-gray-300 italic text-[14px]">{children}</blockquote>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside space-y-1.5 my-4 text-gray-200 text-[14px]">{children}</ul>
                  ),
                  hr: () => <div className="divider my-6" />,
                }}
              >
                {main}
              </Markdown>
            </div>
          )}

          {/* 🐕 边牧内心OS - 全屏弹出 */}
          {collie && !isStreaming && (
            <>
              {/* 触发按钮 */}
              <div className="mt-8 pt-5 border-t border-white/[0.03]">
                <button
                  onClick={() => setCollieOpen(true)}
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[#0a0a12] border border-purple-900/20 hover:border-purple-700/40 transition-all group"
                >
                  <img src="/collie.jpg" className="w-10 h-10 rounded-full ring-1 ring-purple-800/30 shrink-0" alt="" />
                  <div className="text-left flex-1">
                    <p className="text-[13px] text-gray-200 font-medium font-body">边牧有话想对你说</p>
                    <p className="text-[11px] text-gray-600 group-hover:text-gray-400 transition-colors mt-0.5">
                      "解读结束了，但我忍不住了。点开看看？🐶"
                    </p>
                  </div>
                  <span className="text-gray-700 group-hover:text-purple-400 transition-colors text-lg">→</span>
                </button>
              </div>

              {/* 全屏弹出层 */}
              {collieOpen && (
                <div
                  className="fixed inset-0 z-50 overflow-y-auto"
                  onClick={() => setCollieOpen(false)}
                >
                  {/* 背景遮罩 */}
                  <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" />

                  {/* 内容区（可滚动，顶部留安全距离） */}
                  <div className="relative min-h-full flex items-start justify-center py-16 px-5">
                    <div
                      className="relative w-full max-w-md animate-slide-up"
                      onClick={(e) => e.stopPropagation()}
                    >
                    {/* 顶部边牧头像 */}
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-purple-800/40 ring-offset-2 ring-offset-black shadow-[0_0_40px_rgba(100,60,160,0.25)]">
                        <img src="/collie.jpg" className="w-full h-full object-cover" alt="" />
                      </div>
                    </div>

                    {/* 内容 */}
                    <div className="p-6 rounded-3xl bg-[#0c0c18] border border-purple-900/25 shadow-2xl">
                      <p className="text-center text-[10px] text-purple-400/60 tracking-[0.3em] uppercase mb-5">INNER MONOLOGUE</p>

                      <Markdown
                        components={{
                          p: ({ children }) => (
                            <p className="text-[14px] leading-[2] text-gray-200 mb-3 last:mb-0 font-body">{children}</p>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-medium text-white not-italic">{children}</strong>
                          ),
                          em: ({ children }) => (
                            <em className="text-purple-200">{children}</em>
                          ),
                        }}
                      >
                        {collie}
                      </Markdown>

                      <div className="mt-6 pt-4 border-t border-white/[0.04] text-center">
                        <button
                          onClick={() => setCollieOpen(false)}
                          className="text-[12px] text-gray-500 hover:text-gray-300 transition-colors font-body"
                        >
                          知道了，闭嘴吧你这条狗
                        </button>
                      </div>
                    </div>
                  </div>
                  </div>
                </div>
              )}
            </>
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
