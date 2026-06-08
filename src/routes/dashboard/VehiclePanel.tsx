import type { DashboardState } from '../../lib/dashboard-data'
import { IconBattery, IconDroplet, IconSun } from './Icons'

interface Props {
  vehicle: DashboardState['vehicle']
}

export function VehiclePanel({ vehicle }: Props) {
  const tireColors = { normal: '#4ade80', warn: '#facc15', alert: '#f87171' }

  return (
    <div className="flex h-full flex-col gap-2.5">
      {/* Battery + Water */}
      <div className="grid grid-cols-2 gap-2.5">
        <StatCard icon={<IconBattery />} label="Battery" value={`${vehicle.batteryPct}`} unit="%" color="#4ade80" sub="健康: 良好" />
        <StatCard icon={<IconDroplet />} label="Water" value={`${vehicle.waterLiters}`} unit={`/${vehicle.waterCapacity}L`} color="#3b82f6" sub={`${Math.round((vehicle.waterLiters / vehicle.waterCapacity) * 100)}%`} />
      </div>

      {/* Solar */}
      <div className={`flex items-center gap-3 rounded border p-2.5 transition ${vehicle.solarKw > 0.1 ? 'border-yellow-500/30 bg-yellow-900/12' : 'border-yellow-500/10 bg-yellow-900/5'}`}>
        <div className={`flex h-10 w-10 items-center justify-center rounded-full border bg-yellow-500/10 ${vehicle.solarKw > 0.1 ? 'border-yellow-500/50 text-yellow-400 shadow-[0_0_10px_rgba(234,179,8,0.2)]' : 'border-yellow-500/20 text-yellow-800'}`}>
          <IconSun />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div className="text-[10px] uppercase tracking-wider text-yellow-200/60">Solar Charge</div>
            <div className={`text-[9px] font-bold uppercase tracking-tighter ${vehicle.solarKw > 0.1 ? 'text-yellow-400' : 'text-yellow-900'}`}>
              {vehicle.solarKw > 0.1 ? '● Active' : '○ Standby'}
            </div>
          </div>
          <div className="font-mono text-xl font-bold text-white">
            {vehicle.solarKw.toFixed(2)} <span className="text-xs text-yellow-400/80">kW</span>
          </div>
        </div>
      </div>

      {/* Tire Pressure */}
      <div className="flex flex-1 flex-col rounded border border-white/8 bg-black/25 p-2.5">
        <div className="mb-1.5 text-center text-[10px] uppercase tracking-wider text-cyan-300/50">
          Tire Pressure
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="relative">
            <div className="relative flex h-24 w-14 items-center justify-center rounded-xl border border-cyan-700/30 bg-cyan-900/8">
              <div className="h-16 w-8 rounded-lg border border-cyan-500/20" />
              {[
                { pos: '-left-2.5 top-2.5', idx: 0 },
                { pos: '-right-2.5 top-2.5', idx: 1 },
                { pos: '-left-2.5 bottom-2.5', idx: 2 },
                { pos: '-right-2.5 bottom-2.5', idx: 3 },
              ].map(({ pos, idx }) => {
                const t = vehicle.tires[idx]
                const c = tireColors[t.status]
                return (
                  <div
                    key={idx}
                    className={`absolute ${pos} h-6 w-2.5 rounded-sm`}
                    style={{ background: `${c}cc`, boxShadow: `0 0 6px ${c}60`, animation: t.status !== 'normal' ? 'pulse 1.2s ease-in-out infinite' : undefined }}
                  />
                )
              })}
            </div>
            {[
              { pos: 'left-[-46px] top-2.5', idx: 0 },
              { pos: 'right-[-46px] top-2.5', idx: 1 },
              { pos: 'left-[-46px] bottom-2.5', idx: 2 },
              { pos: 'right-[-46px] bottom-2.5', idx: 3 },
            ].map(({ pos, idx }) => {
              const t = vehicle.tires[idx]
              const c = tireColors[t.status]
              return (
                <div key={`v-${idx}`} className={`absolute ${pos} rounded bg-black/40 px-1 font-mono text-xs`} style={{ color: c }}>
                  {t.bar}<span className="text-[9px] text-gray-500">bar</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, unit, color, sub }: {
  icon: React.ReactNode; label: string; value: string; unit: string; color: string; sub: string
}) {
  return (
    <div className="group relative flex flex-col items-center justify-center overflow-hidden rounded border border-white/8 bg-black/25 p-2.5 transition hover:bg-black/35">
      <div className="absolute bottom-0 h-0.5 w-full transition-all group-hover:h-1" style={{ background: color, opacity: 0.6 }} />
      <div className="mb-1 flex w-full items-center justify-between">
        <span className="text-xl" style={{ color }}>{icon}</span>
        <span className="text-[10px] text-gray-500">{label}</span>
      </div>
      <div className="font-mono text-3xl font-bold text-white">
        {value}<span className="text-sm" style={{ color }}>{unit}</span>
      </div>
      <div className="mt-0.5 text-[10px]" style={{ color: `${color}88` }}>{sub}</div>
    </div>
  )
}
