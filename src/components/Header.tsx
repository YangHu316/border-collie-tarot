export default function Header() {
  return (
    <header className="text-center pt-12 pb-8 animate-fade-in relative z-10">
      {/* 边牧头像 */}
      <div className="w-[72px] h-[72px] mx-auto mb-5 rounded-full overflow-hidden ring-2 ring-purple-900/30 ring-offset-2 ring-offset-[#07070f] shadow-[0_0_30px_rgba(100,60,160,0.15)]">
        <img
          src="/collie.jpg"
          alt="边牧塔罗师"
          className="w-full h-full object-cover"
        />
      </div>

      <h1 className="text-3xl md:text-4xl font-serif font-semibold text-gray-50 tracking-wider">
        边牧塔罗
      </h1>
      <p className="text-gray-500 text-[11px] mt-2 tracking-[0.25em] uppercase font-light">
        Border Collie Tarot
      </p>

      <p className="text-gray-600 text-[13px] mt-4 max-w-sm mx-auto leading-relaxed font-body">
        「 犬类智商天花板，勉为其难替你翻牌 」
      </p>

      <div className="divider w-16 mx-auto mt-6" />
    </header>
  )
}
