import type { CSSProperties, ReactNode } from 'react'

interface Props {
  title: string
  icon: ReactNode
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function Panel({ title, icon, children, className = '', style }: Props) {
  return (
    <div
      className={`group/panel relative flex flex-col overflow-hidden rounded-lg border border-cyan-500/20 transition-colors hover:border-cyan-500/35 ${className}`}
      style={{
        background: 'rgba(11, 20, 38, 0.75)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 0 15px rgba(0, 255, 255, 0.05), inset 0 0 20px rgba(0, 150, 255, 0.04)',
        ...style,
      }}
    >
      {/* Corner accents */}
      <div className="pointer-events-none absolute -left-px -top-px z-10 h-[14px] w-[14px] rounded-tl-lg border-l-2 border-t-2 border-cyan-400 shadow-[-2px_-2px_4px_rgba(34,211,238,0.3)]" />
      <div className="pointer-events-none absolute -bottom-px -right-px z-10 h-[14px] w-[14px] rounded-br-lg border-b-2 border-r-2 border-cyan-400 shadow-[2px_2px_4px_rgba(34,211,238,0.3)]" />

      <div className="flex items-center gap-2 border-b border-cyan-500/20 px-4 py-2.5 text-[0.8rem] font-bold tracking-wider text-cyan-400">
        <span className="flex h-5 w-5 items-center justify-center text-cyan-400">{icon}</span>
        {title}
      </div>
      <div className="flex flex-1 flex-col overflow-hidden p-3.5">
        {children}
      </div>
    </div>
  )
}
