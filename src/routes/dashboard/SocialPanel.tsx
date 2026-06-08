import type { DashboardState } from '../../lib/dashboard-data'

interface Props {
  social: DashboardState['social']
}

export function SocialPanel({ social }: Props) {
  return (
    <div className="flex h-full gap-2.5">
      {/* Offline photos */}
      <div className="relative flex flex-1 flex-col overflow-hidden rounded border border-white/8 bg-black/25 p-2.5">
        <div className="mb-1.5 text-[10px] uppercase tracking-wider text-cyan-300/50">
          Offline Photos
        </div>
        <div className="flex flex-1 items-center gap-2">
          {[
            'from-cyan-900/30 to-blue-900/20',
            'from-blue-900/30 to-indigo-900/20',
            'from-teal-900/30 to-cyan-900/20',
          ].map((grad, i) => (
            <div
              key={i}
              className={`flex h-full flex-1 items-center justify-center overflow-hidden rounded border border-white/5 bg-gradient-to-br ${grad} transition hover:border-cyan-500/30`}
            >
              <span className="text-[10px] text-white/10">{i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Online comments */}
      <div className="relative flex flex-1 flex-col overflow-hidden rounded border border-white/8 bg-black/25 p-2.5">
        <div className="mb-1.5 text-[10px] uppercase tracking-wider text-cyan-300/50">
          Social Media
        </div>
        <div className="flex flex-1 flex-col justify-between gap-1.5 overflow-y-auto pr-0.5">
          {social.comments.map((c, i) => (
            <div key={i} className="flex items-start gap-2 rounded border border-white/4 bg-black/30 p-1.5 transition hover:border-cyan-500/20">
              <div
                className="h-6 w-6 flex-shrink-0 rounded-full border border-cyan-500/40"
                style={{ background: `hsl(${c.avatar * 7}, 50%, 25%)` }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold text-cyan-400/80">
                  {c.handle} <span className="font-normal text-gray-600">· {c.ago}</span>
                </div>
                <div className="truncate text-[11px] text-gray-400">{c.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
