import type { DashboardState } from '../../lib/dashboard-data'

interface Props {
  projects: DashboardState['projects']
  story: DashboardState['story']
}

export function ProjectsPanel({ projects, story }: Props) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      {projects.map((p) => {
        const color = p.status === 'done' ? '#4ade80' : p.status === 'active' ? '#22d3ee' : '#555'
        const statusLabel = p.status === 'done' ? '已完成' : p.status === 'active' ? '进行中' : '计划中'
        return (
          <div key={p.name} className="group rounded border border-blue-500/15 bg-blue-900/15 p-2.5 transition hover:bg-blue-900/25">
            <div className="mb-1 flex items-end justify-between">
              <div className="text-sm font-bold tracking-wide text-white">{p.name}</div>
              <span className="rounded px-1.5 py-px text-[10px]" style={{ color, background: `${color}12`, border: `1px solid ${color}30` }}>
                {statusLabel}
              </span>
            </div>
            <div className="mb-2.5 text-[10px] text-gray-500">{p.nameEn}</div>
            <div className="mb-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
              <div className="relative h-full transition-all" style={{ width: `${p.progress}%`, background: color, opacity: 0.75 }}>
                {p.status === 'active' && <div className="absolute inset-0 animate-pulse bg-white/15" />}
              </div>
            </div>
            <div className="flex justify-between text-[10px] text-gray-500">
              <span className="font-mono" style={{ color: `${color}cc` }}>{p.progress}%</span>
              <span>{p.metricLabel}: <span className="font-mono font-bold" style={{ color: `${color}cc` }}>{p.metricValue}</span></span>
            </div>
          </div>
        )
      })}

      {/* Story */}
      <div className="mt-auto">
        <div className="mb-1.5 border-b border-cyan-500/10 pb-1 text-[10px] uppercase tracking-wider text-cyan-400/50">
          Latest Story
        </div>
        <div className="group flex cursor-pointer items-center gap-3 rounded border border-white/5 bg-black/30 p-2 transition hover:border-cyan-500/20">
          <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded border border-gray-700">
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cyan-900/40 to-blue-900/40 text-xs text-cyan-400/30">
              STORY
            </div>
          </div>
          <div className="flex-1">
            <div className="mb-0.5 text-sm font-bold text-white">{story.city}</div>
            <div className="line-clamp-2 text-[11px] leading-relaxed text-gray-500">{story.text}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
