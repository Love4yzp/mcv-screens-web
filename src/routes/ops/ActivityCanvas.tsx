import { useRef, useEffect } from 'react'
import type { ActivityEvent, DeviceStatus } from '../../lib/mock-data'

interface Props {
  activity?: ActivityEvent
  devices: DeviceStatus[]
}

interface Particle {
  fromIdx: number
  toIdx: number
  t: number
  speed: number
  size: number
  alpha: number
  color: string
}

const NODE_POSITIONS = [
  { x: 0.5, y: 0.22, label: 'r100x', sub: 'IoT Gateway' },
  { x: 0.28, y: 0.62, label: 'r2x', sub: 'AI Gateway' },
  { x: 0.72, y: 0.62, label: 'j50', sub: 'Inference' },
]

const LINKS = [
  [0, 1], [0, 2], [1, 2],
]

const STATUS_COLORS: Record<string, string> = {
  online: '#4CAF50',
  busy: '#FF9800',
  infer: '#2196F3',
  idle: '#444444',
  offline: '#F44336',
}

const ACTIVITY_COLORS: Record<string, string> = {
  xiaozhi: '#2196F3',
  lora: '#FF9800',
  inference: '#00ff88',
  reachy: '#9C27B0',
}

export function ActivityCanvas({ activity, devices }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const frameRef = useRef(0)
  const timeRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.scale(dpr, dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = particlesRef.current

    // Pre-populate particles
    for (let i = 0; i < 20; i++) {
      spawnParticle(particles, activity)
      particles[particles.length - 1].t = Math.random()
    }

    function animate() {
      const ctx = canvas!.getContext('2d')
      if (!ctx) return
      const W = canvas!.getBoundingClientRect().width
      const H = canvas!.getBoundingClientRect().height
      timeRef.current += 0.016

      ctx.clearRect(0, 0, W, H)

      // Subtle grid
      ctx.strokeStyle = 'rgba(255,255,255,0.02)'
      ctx.lineWidth = 0.5
      for (let x = 0; x < W; x += 50) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke()
      }
      for (let y = 0; y < H; y += 50) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
      }

      const nodes = NODE_POSITIONS.map(n => ({ x: n.x * W, y: n.y * H }))

      // Draw links
      LINKS.forEach(([a, b]) => {
        ctx.beginPath()
        ctx.moveTo(nodes[a].x, nodes[a].y)
        ctx.lineTo(nodes[b].x, nodes[b].y)
        ctx.strokeStyle = 'rgba(0,255,136,0.06)'
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.strokeStyle = 'rgba(0,255,136,0.02)'
        ctx.lineWidth = 6
        ctx.stroke()
      })

      // Spawn particles
      if (Math.random() < (activity ? 0.2 : 0.08)) {
        spawnParticle(particles, activity)
      }

      // Update & draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.t += p.speed
        if (p.t > 1) { particles.splice(i, 1); continue }

        const from = nodes[p.fromIdx]
        const to = nodes[p.toIdx]
        const x = from.x + (to.x - from.x) * p.t
        const y = from.y + (to.y - from.y) * p.t
        const fade = p.t < 0.1 ? p.t / 0.1 : p.t > 0.85 ? (1 - p.t) / 0.15 : 1

        // Glow
        ctx.beginPath()
        ctx.arc(x, y, p.size * 4, 0, Math.PI * 2)
        ctx.fillStyle = colorWithAlpha(p.color, 0.06 * fade)
        ctx.fill()

        // Dot
        ctx.beginPath()
        ctx.arc(x, y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = colorWithAlpha(p.color, p.alpha * fade)
        ctx.fill()
      }

      // Draw nodes
      nodes.forEach((n, i) => {
        const device = devices[i]
        const color = STATUS_COLORS[device?.status || 'offline']
        const pulse = 1 + 0.12 * Math.sin(timeRef.current * 2 + i * 2.5)
        const nodeR = 24

        // Outer glow
        const grd = ctx.createRadialGradient(n.x, n.y, nodeR * 0.3, n.x, n.y, nodeR * 2.5 * pulse)
        grd.addColorStop(0, colorWithAlpha(color, 0.15))
        grd.addColorStop(1, colorWithAlpha(color, 0))
        ctx.beginPath()
        ctx.arc(n.x, n.y, nodeR * 2.5 * pulse, 0, Math.PI * 2)
        ctx.fillStyle = grd
        ctx.fill()

        // Ring
        ctx.beginPath()
        ctx.arc(n.x, n.y, nodeR, 0, Math.PI * 2)
        ctx.strokeStyle = colorWithAlpha(color, 0.4 + 0.15 * Math.sin(timeRef.current * 2 + i * 2.5))
        ctx.lineWidth = 1.5
        ctx.stroke()

        // Center dot
        ctx.beginPath()
        ctx.arc(n.x, n.y, 4, 0, Math.PI * 2)
        ctx.fillStyle = colorWithAlpha(color, 0.9)
        ctx.fill()

        // Label
        const pos = NODE_POSITIONS[i]
        ctx.textAlign = 'center'
        ctx.font = "bold 13px 'JetBrains Mono', monospace"
        ctx.fillStyle = colorWithAlpha(color, 0.9)
        ctx.fillText(pos.label, n.x, n.y + nodeR + 20)
        ctx.font = "9px 'JetBrains Mono', monospace"
        ctx.fillStyle = 'rgba(255,255,255,0.2)'
        ctx.fillText(pos.sub, n.x, n.y + nodeR + 34)
      })

      // Activity label in center
      if (activity) {
        const cx = W * 0.5
        const cy = H * 0.44
        const aColor = ACTIVITY_COLORS[activity.type] || '#00ff88'

        ctx.textAlign = 'center'
        ctx.font = "bold 11px 'JetBrains Mono', monospace"
        ctx.fillStyle = colorWithAlpha(aColor, 0.6)
        ctx.fillText(activity.label, cx, cy - 8)
        ctx.font = "10px 'JetBrains Mono', monospace"
        ctx.fillStyle = 'rgba(255,255,255,0.25)'
        ctx.fillText(activity.detail, cx, cy + 8)
      }

      frameRef.current = requestAnimationFrame(animate)
    }

    frameRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frameRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [activity, devices])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
}

function spawnParticle(particles: Particle[], activity?: ActivityEvent) {
  const link = LINKS[Math.floor(Math.random() * LINKS.length)]
  const rev = Math.random() > 0.5
  const color = activity ? (ACTIVITY_COLORS[activity.type] || '#00ff88') : '#00ff88'

  particles.push({
    fromIdx: rev ? link[1] : link[0],
    toIdx: rev ? link[0] : link[1],
    t: 0,
    speed: 0.003 + Math.random() * 0.007,
    size: 1.5 + Math.random() * 2,
    alpha: 0.3 + Math.random() * 0.5,
    color,
  })
}

function colorWithAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}
