import { useState, useEffect, useRef } from 'react'
import { getSimulatedState } from '../../lib/simulation-engine'
import type { DashboardState } from '../../lib/dashboard-data'
import { Panel } from './Panel'
import { EnvPanel } from './EnvPanel'
import { ClusterPanel } from './ClusterPanel'
import { RouteMap } from './RouteMap'
import { VehiclePanel } from './VehiclePanel'
import { ProjectsPanel } from './ProjectsPanel'
import { SocialPanel } from './SocialPanel'
import { IconLeaf, IconNetwork, IconBattery, IconComments, IconSatellite } from './Icons'

export default function Dashboard() {
  const [state, setState] = useState<DashboardState>(() => getSimulatedState(Date.now()))
  const [now, setNow] = useState(new Date())

  const tempHistories = useRef<Record<string, number[]>>({
    env: [],
    j50: [],
    r2x: [],
  })

  useEffect(() => {
    // Seed initial history
    const baseTime = Date.now()
    for (let i = 20; i >= 0; i--) {
      const s = getSimulatedState(baseTime - i * 10000)
      tempHistories.current.env.push(s.env.temp)
      tempHistories.current.j50.push(s.cluster.j50.temp)
      tempHistories.current.r2x.push(s.cluster.r2x.temp)
    }

    const t = setInterval(() => {
      const wallNow = Date.now()
      const s = getSimulatedState(wallNow)
      setState(s)
      setNow(new Date())

      const h = tempHistories.current
      h.env = [...h.env.slice(-29), s.env.temp]
      h.j50 = [...h.j50.slice(-29), s.cluster.j50.temp]
      h.r2x = [...h.r2x.slice(-29), s.cluster.r2x.temp]
    }, 1000) // Increased frequency for micro-jitter visibility

    return () => clearInterval(t)
  }, [])

  const pad = (n: number) => String(n).padStart(2, '0')
  const timeStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden"
      style={{
        fontFamily: "'Noto Sans SC', system-ui, sans-serif",
        background: '#050914',
        color: '#e2e8f0',
        backgroundImage: 'linear-gradient(to right, rgba(0, 255, 255, 0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 255, 255, 0.02) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      {/* Main Grid */}
      <div
        className="flex-1 p-4 pb-1"
        style={{
          display: 'grid',
          gridTemplateColumns: '3fr 5.5fr 3fr',
          gridTemplateRows: 'repeat(12, 1fr)',
          gap: '14px',
        }}
      >
        {/* Left top: Environment */}
        <div style={{ gridColumn: 1, gridRow: '1 / span 6' }}>
          <Panel title="Environmental Sensor Data" icon={<IconLeaf />} className="h-full">
            <EnvPanel env={state.env} tempHistory={tempHistories.current.env} />
          </Panel>
        </div>

        {/* Left bottom: Projects */}
        <div style={{ gridColumn: 1, gridRow: '7 / span 6' }}>
          <Panel title="AI Co-Creation Progress" icon={<IconNetwork />} className="h-full">
            <ProjectsPanel projects={state.projects} story={state.story} />
          </Panel>
        </div>

        {/* Center top: Map */}
        <div style={{ gridColumn: 2, gridRow: '1 / span 8' }}>
          <div
            className="relative h-full overflow-hidden rounded-lg border border-cyan-500/25"
            style={{ background: 'rgba(11, 20, 38, 0.7)' }}
          >
            <RouteMap journey={state.journey} />
          </div>
        </div>

        {/* Center bottom: Social */}
        <div style={{ gridColumn: 2, gridRow: '9 / span 4' }}>
          <Panel title="Community Interaction" icon={<IconComments />} className="h-full">
            <SocialPanel social={state.social} />
          </Panel>
        </div>

        {/* Right top: Cluster */}
        <div style={{ gridColumn: 3, gridRow: '1 / span 7' }}>
          <Panel title="Computing Cluster" icon={<IconSatellite />} className="h-full">
            <ClusterPanel j50={state.cluster.j50} r2x={state.cluster.r2x} tempHistories={tempHistories.current} />
          </Panel>
        </div>

        {/* Right bottom: Vehicle */}
        <div style={{ gridColumn: 3, gridRow: '8 / span 5' }}>
          <Panel title="Vehicle & Life Support" icon={<IconBattery />} className="h-full">
            <VehiclePanel vehicle={state.vehicle} />
          </Panel>
        </div>
      </div>

      {/* Footer */}
      <div className="flex h-9 items-center justify-between border-t border-cyan-900/30 bg-black/50 px-6 text-[10px] tracking-wider text-cyan-500/50 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="text-xs text-cyan-400/60"><IconSatellite /></span>
          <span className="uppercase">Chaihuo Mobile Data Center</span>
          <span className="h-3 w-px bg-cyan-800/30" />
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-green-500/80" />
            <span className="text-green-400/50">ONLINE</span>
          </span>
        </div>
        <div className="font-mono text-[11px] tracking-wider text-cyan-400/60">
          {timeStr}
        </div>
      </div>
    </div>
  )
}
