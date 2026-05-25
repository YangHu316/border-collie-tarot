interface Props {
  question: string
  setQuestion: (q: string) => void
  disabled: boolean
}

export default function QuestionInput({ question, setQuestion, disabled }: Props) {
  return (
    <div className="w-full max-w-md mx-auto mb-5 animate-fade-in relative z-10">
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        disabled={disabled}
        placeholder="闭眼，把困扰你的事情写在这里..."
        rows={2}
        className="w-full px-5 py-4 rounded-2xl glass
          hover:border-purple-900/30 focus:border-purple-700/40 focus:ring-1 focus:ring-purple-700/20
          text-[14px] text-gray-200 placeholder-gray-600 outline-none resize-none
          leading-relaxed font-body
          transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      />
    </div>
  )
}
