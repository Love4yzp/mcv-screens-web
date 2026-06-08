import { useRef, useEffect } from 'react'
import type { DeviceNode } from '../../lib/dashboard-data'
import { IconChip } from './Icons'

interface Props {
  j50: DeviceNode
  r2x: DeviceNode
  tempHistories: Record<string, number[]>
}

export function ClusterPanel({ j50, r2x, tempHistories }: Props) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <NodeCard node={j50} color="#22d3ee" tempHistory={tempHistories['j50'] ?? []} />
      <NodeCard node={r2x} color="#60a5fa" tempHistory={tempHistories['r2x'] ?? []} />
    </div>
  )
}

function NodeCard({ node, color, tempHistory }: { node: DeviceNode; color: string; tempHistory: number[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || tempHistory.length < 2) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    const W = rect.width
    const H = rect.height
    const min = Math.min(...tempHistory, 20)
    const max = Math.max(...tempHistory, 90)
    const range = max - min || 1

    ctx.clearRect(0, 0, W, H)

    const isAlert = tempHistory[tempHistory.length - 1] > 80
    const strokeColor = isAlert ? '#f87171' : color

    const gradient = ctx.createLinearGradient(0, 0, 0, H)
    gradient.addColorStop(0, isAlert ? 'rgba(248,113,113,0.2)' : `${color}22`)
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.beginPath()
    tempHistory.forEach((v, i) => {
      const x = (W * i) / (tempHistory.length - 1)
      const y = H - (H * (v - min)) / range
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
    })
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath()
    ctx.fillStyle = gradient; ctx.fill()

    ctx.beginPath()
    tempHistory.forEach((v, i) => {
      const x = (W * i) / (tempHistory.length - 1)
      const y = H - (H * (v - min)) / range
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
    })
    ctx.strokeStyle = strokeColor; ctx.lineWidth = 1.5
    ctx.shadowColor = strokeColor; ctx.shadowBlur = 6; ctx.stroke()
  }, [tempHistory, color])

  const ramPct = Math.round((node.ram_used / node.ram_total) * 100)
  const isHot = node.temp > 80

  return (
    <div
      className="group flex-1 rounded border border-white/8 bg-black/25 p-3 transition hover:bg-black/35"
      style={{ borderColor: isHot ? 'rgba(248,113,113,0.4)' : undefined, animation: isHot ? 'pulse 1.5s ease-in-out infinite' : undefined }}
    >
      {/* Header */}
      <div className="mb-2 flex items-center justify-between border-b pb-1.5" style={{ borderColor: `${color}20` }}>
        <span className="flex items-center gap-2 text-sm font-bold text-white">
          <span className="text-base" style={{ color }}><IconChip /></span> {node.name}
        </span>
        <span className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>
          {node.net_type} <span className="font-mono font-bold">{node.latency_ms}ms</span>
        </span>
      </div>

      {/* CPU / GPU gauges */}
      <div className="mb-2 grid grid-cols-2 gap-2">
        <GaugeMini label="CPU" value={node.cpu} color={color} />
        <GaugeMini label="GPU" value={node.gpu} color={color} />
      </div>

      {/* RAM */}
      <div className="mb-2 px-0.5">
        <div className="mb-1 flex justify-between text-[10px] text-gray-500">
          <span>RAM</span>
          <span className="font-mono" style={{ color }}>{node.ram_used} / {node.ram_total} GB</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full border border-gray-700 bg-gray-800">
          <div className="h-full rounded-full transition-all" style={{ width: `${ramPct}%`, background: color, boxShadow: `0 0 6px ${color}` }} />
        </div>
      </div>

      {/* Temperature */}
      <div className="flex items-center gap-2 px-0.5">
        <span className={`font-mono text-xs font-bold ${isHot ? 'text-red-400' : ''}`} style={{ color: isHot ? undefined : `${color}cc` }}>
          {node.temp}°C
        </span>
        <canvas ref={canvasRef} className="h-7 flex-1" />
      </div>
    </div>
  )
}

function GaugeMini({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = value / 100
  const r = 28
  const cx = 40
  const cy = 36
  const startAngle = Math.PI * 1.1
  const endAngle = -Math.PI * 0.1
  const total = endAngle - startAngle

  const x1 = cx + r * Math.cos(startAngle)
  const y1 = cy + r * Math.sin(startAngle)
  const ex = cx + r * Math.cos(endAngle)
  const ey = cy + r * Math.sin(endAngle)
  const valAngle = startAngle + total * pct
  const x2 = cx + r * Math.cos(valAngle)
  const y2 = cy + r * Math.sin(valAngle)
  const largeFull = Math.abs(total) > Math.PI ? 1 : 0
  const largeVal = Math.abs(total * pct) > Math.PI ? 1 : 0
  const sweep = total > 0 ? 1 : 0

  return (
    <div className="relative text-center">
      <svg viewBox="0 0 80 48" className="h-14 w-full">
        <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeFull} ${sweep} ${ex} ${ey}`} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" strokeLinecap="round" />
        <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeVal} ${sweep} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
      </svg>
      <div className="absolute bottom-0 w-full text-center text-xs text-gray-300">
        {label} <span className="font-mono font-bold" style={{ color }}>{value}%</span>
      </div>
    </div>
  )
}
