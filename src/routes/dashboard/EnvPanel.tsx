import { useRef, useEffect } from 'react'
import type { DashboardState } from '../../lib/dashboard-data'

interface Props {
  env: DashboardState['env']
  tempHistory: number[]
}

export function EnvPanel({ env, tempHistory }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    const W = rect.width
    const H = rect.height
    const pad = 4
    const data = tempHistory
    if (data.length < 2) return

    const min = Math.min(...data) - 2
    const max = Math.max(...data) + 2
    const range = max - min || 1

    ctx.clearRect(0, 0, W, H)

    const gradient = ctx.createLinearGradient(0, pad, 0, H - pad)
    gradient.addColorStop(0, 'rgba(6, 182, 212, 0.3)')
    gradient.addColorStop(1, 'rgba(6, 182, 212, 0)')

    ctx.beginPath()
    data.forEach((v, i) => {
      const x = pad + ((W - pad * 2) * i) / (data.length - 1)
      const y = pad + (H - pad * 2) * (1 - (v - min) / range)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.lineTo(W - pad, H - pad)
    ctx.lineTo(pad, H - pad)
    ctx.closePath()
    ctx.fillStyle = gradient
    ctx.fill()

    ctx.beginPath()
    data.forEach((v, i) => {
      const x = pad + ((W - pad * 2) * i) / (data.length - 1)
      const y = pad + (H - pad * 2) * (1 - (v - min) / range)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.strokeStyle = '#06b6d4'
    ctx.lineWidth = 2
    ctx.shadowColor = '#06b6d4'
    ctx.shadowBlur = 6
    ctx.stroke()
  }, [tempHistory])

  const aqiColors = { good: '#4ade80', moderate: '#facc15', bad: '#f87171' }
  const aqiLabels = { good: '优', moderate: '良', bad: '差' }

  return (
    <div className="flex h-full flex-col gap-2.5">
      {/* Compact header */}
      <div className="flex items-center justify-between rounded bg-black/30 px-2.5 py-1.5">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <span className="text-lg text-yellow-400">☀</span> {env.location}
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="rounded px-1 py-px text-[10px] font-bold"
            style={{ color: aqiColors[env.aqiLevel], background: `${aqiColors[env.aqiLevel]}15`, border: `1px solid ${aqiColors[env.aqiLevel]}40` }}
          >
            {aqiLabels[env.aqiLevel]}
          </span>
          <span className="font-mono text-sm text-white">{env.pm25}</span>
          <span className="text-[10px] text-gray-500">µg/m³</span>
        </div>
      </div>

      {/* Temp + Humidity */}
      <div className="grid flex-1 grid-cols-2 gap-2.5">
        <div className="group flex flex-col rounded border border-blue-500/15 bg-blue-900/15 p-2.5 transition hover:border-cyan-500/30">
          <div className="mb-0.5 text-[10px] uppercase tracking-wider text-cyan-300/60">Temperature</div>
          <div className="font-mono text-4xl font-bold tracking-wider text-white">
            {env.temp}<span className="text-lg text-cyan-500">°C</span>
          </div>
          <canvas ref={canvasRef} className="mt-1.5 w-full flex-1" />
        </div>

        <div className="group flex flex-col rounded border border-blue-500/15 bg-blue-900/15 p-2.5 transition hover:border-cyan-500/30">
          <div className="mb-0.5 text-[10px] uppercase tracking-wider text-cyan-300/60">Humidity</div>
          <div className="font-mono text-4xl font-bold tracking-wider text-white">
            {env.humidity}<span className="text-lg text-cyan-500">%</span>
          </div>
          <HumidityGauge value={env.humidity} />
        </div>
      </div>

      {/* Pressure + Altitude */}
      <div className="relative flex items-center justify-between overflow-hidden rounded border border-blue-500/15 bg-blue-900/15 p-3 transition hover:border-cyan-500/30">
        {/* Subtle mountain silhouette */}
        <svg className="absolute right-2 top-1 h-16 w-20 text-cyan-500/[0.04]" viewBox="0 0 24 24" fill="currentColor">
          <path d="m8 3 4 8 5-5 5 15H2z" />
        </svg>
        <div className="z-10">
          <div className="mb-0.5 text-[10px] uppercase tracking-wider text-cyan-300/60">Pressure</div>
          <div className="font-mono text-3xl font-bold text-white">
            {env.pressure} <span className="text-sm text-cyan-500">hPa</span>
          </div>
        </div>
        <div className="z-10 h-8 w-px bg-cyan-500/20" />
        <div className="z-10 text-right">
          <div className="mb-0.5 text-[10px] uppercase tracking-wider text-cyan-300/60">Altitude</div>
          <div className="font-mono text-3xl font-bold text-white">
            {env.altitude}<span className="text-sm text-cyan-500">m</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function HumidityGauge({ value }: { value: number }) {
  const pct = Math.min(value / 100, 1)
  const r = 34
  const cx = 50
  const cy = 44
  const startAngle = -200 * (Math.PI / 180)
  const endAngle = 20 * (Math.PI / 180)
  const totalAngle = endAngle - startAngle

  const x1 = cx + r * Math.cos(startAngle)
  const y1 = cy + r * Math.sin(startAngle)
  const valAngle = startAngle + totalAngle * pct
  const x2 = cx + r * Math.cos(valAngle)
  const y2 = cy + r * Math.sin(valAngle)
  const largeArc = totalAngle * pct > Math.PI ? 1 : 0
  const ex = cx + r * Math.cos(endAngle)
  const ey = cy + r * Math.sin(endAngle)
  const fullLargeArc = totalAngle > Math.PI ? 1 : 0

  return (
    <svg viewBox="0 0 100 58" className="mt-auto w-full">
      <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${fullLargeArc} 1 ${ex} ${ey}`} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" strokeLinecap="round" />
      <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`} fill="none" stroke="#06b6d4" strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}
