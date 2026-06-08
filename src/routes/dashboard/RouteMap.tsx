import { useMemo } from 'react'
import { geoMercator, geoPath } from 'd3-geo'
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import chinaGeoJson from '../../data/china-provinces.json'
import { routeCities } from '../../data/route-cities'
import type { DashboardState } from '../../lib/dashboard-data'

interface Props {
  journey: DashboardState['journey']
}

// 马形路线 SVG（从设计师 DXF 导出，仿射变换适配 d3-geo 投影坐标）
const horseRouteD = 'M 508,453 L 446,450 L 438.39,424.40 L 433.76,409.20 L 438.97,375.11 L 417.72,343.01 L 361.33,340.87 L 325.98,353.08 L 260.39,339.59 L 239.16,356.46 L 246.45,366.64 L 272.85,364.39 L 276.21,369.07 L 273.91,382.00 L 258.63,380.85 L 240.83,381.29 L 220.20,367.20 L 218.99,360.29 L 233.39,320.94 L 196.83,303.59 L 178.32,321.61 L 187.57,346.64 L 171.38,357.13 L 164.12,315.48 L 192.56,283.92 L 202.93,282.16 L 234.60,284.33 L 230.96,228.09 L 216.61,208.60 L 205.58,213.78 L 196.10,211.37 L 175.90,220.80 L 169.93,220.36 L 163.01,227.95 L 153.40,221.06 L 152.44,207.01 L 159.37,201.08 L 187.96,180.20 L 193.85,165.17 L 213.35,151.76 L 212.87,131.10 L 223.54,137.29 L 226.24,147.50 L 237.06,140.48 L 237.92,151.05 L 256.87,150.50 L 272.39,165.54 L 296.15,175.15 L 288.58,177.88 L 312.34,204.12 L 323.38,206.83 L 326.37,221.62 L 342.19,216.05 L 338.07,228.21 L 362.48,243.67 L 398.43,246.27 L 411.56,235.30 L 454.34,219.72 L 472.30,227.36 L 478.62,198.55 L 506.15,154.60 L 530.95,142.77 L 564.26,118.63 L 567.79,124.28 L 576.40,114.81 L 586.43,104.52 L 601.22,99.75 L 594.25,114.19 L 623.33,95.86 L 619.45,129.10 L 598.66,150.27 L 615.73,149.47 L 592.52,167.15 L 573.70,166.18 L 556.34,174.70 L 535.06,201.16 L 515.59,202.94 L 479.96,237.69 L 492.94,250.85 L 507.46,281.08 L 509.09,298.32 L 504.36,343.86 L 514.80,350.35 L 568.68,316.58 L 569.79,326.68 L 564.53,348.67 L 546.36,355.33 L 509.20,369.71 L 488.89,359.71 L 469.61,331.84 L 465.86,379.47 L 449.71,416 L 484.34,432 L 492,440 L 508,453 Z'

const MAP_WIDTH = 800
const MAP_HEIGHT = 600

const geoData = chinaGeoJson as unknown as FeatureCollection<MultiPolygon | Polygon>

const projection = geoMercator()
  .center([104, 35])
  .scale(MAP_WIDTH / 1.3)
  .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2])

const pathGenerator = geoPath().projection(projection)

export function RouteMap({ journey }: Props) {
  const sortedCities = useMemo(() => [...routeCities].sort((a, b) => a.order - b.order), [])

  const segments = useMemo(() => {
    const result: { from: typeof routeCities[0]; to: typeof routeCities[0]; visited: boolean }[] = []
    for (let i = 0; i < sortedCities.length - 1; i++) {
      result.push({
        from: sortedCities[i],
        to: sortedCities[i + 1],
        visited: sortedCities[i].visited && sortedCities[i + 1].visited,
      })
    }
    return result
  }, [sortedCities])

  const lastVisited = useMemo(() => [...sortedCities].reverse().find(c => c.visited), [sortedCities])

  return (
    <div className="relative h-full w-full">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Province outlines — dark theme */}
        <g>
          {geoData.features.map((feature) => {
            const raw = pathGenerator(feature)
            if (!raw) return null
            // Filter out far-flung islands
            const parts = raw.split(/(?=M)/)
            const d = parts.filter((p) => {
              const m = p.match(/^M([-\d.]+),([-\d.]+)/)
              if (!m) return false
              const x = parseFloat(m[1])
              const y = parseFloat(m[2])
              return x > -100 && x < MAP_WIDTH + 100 && y > -100 && y < MAP_HEIGHT + 100
            }).join('')
            if (!d) return null
            return (
              <path
                key={(feature.properties as Record<string, string>)?.adcode ?? (feature.properties as Record<string, string>)?.name}
                d={d}
                fill="rgba(11, 38, 70, 0.6)"
                stroke="#22d3ee"
                strokeWidth="0.8"
                opacity="0.6"
              />
            )
          })}
        </g>

        {/* Horse route background */}
        <path
          d={horseRouteD}
          stroke="#f3d230"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="rgba(243,210,48,0.04)"
          opacity="0.25"
        />

        {/* City connection arcs */}
        {segments.map((seg, i) => {
          const fromPt = projection([seg.from.lng, seg.from.lat])
          const toPt = projection([seg.to.lng, seg.to.lat])
          if (!fromPt || !toPt) return null

          const midX = (fromPt[0] + toPt[0]) / 2
          const midY = (fromPt[1] + toPt[1]) / 2
          const dx = toPt[0] - fromPt[0]
          const dy = toPt[1] - fromPt[1]
          const offset = Math.min(Math.sqrt(dx * dx + dy * dy) * 0.15, 20)
          const cpX = midX + (dy > 0 ? -offset : offset) * 0.5
          const cpY = midY + (dx > 0 ? offset : -offset) * 0.5

          const d = `M ${fromPt[0]} ${fromPt[1]} Q ${cpX} ${cpY} ${toPt[0]} ${toPt[1]}`

          return (
            <path
              key={`seg-${i}`}
              d={d}
              stroke={seg.visited ? '#f3d230' : '#22d3ee'}
              strokeWidth={seg.visited ? 2.5 : 1.2}
              strokeLinecap="round"
              strokeDasharray={seg.visited ? 'none' : '4 4'}
              fill="none"
              opacity={seg.visited ? 0.9 : 0.25}
            />
          )
        })}

        {/* City nodes */}
        {sortedCities.map((city) => {
          const projected = projection([city.lng, city.lat])
          if (!projected) return null
          const [cx, cy] = projected
          const r = city.isOrigin ? 6 : city.visited ? 5 : 3.5
          const [labelDx, labelDy] = city.labelOffset ?? [10, -8]
          const isHead = lastVisited && city.label === lastVisited.label

          return (
            <g key={city.label}>
              {/* Pulse for current city */}
              {isHead && (
                <circle cx={cx} cy={cy} r={14} fill="#f3d230" opacity="0.15">
                  <animate attributeName="r" values="10;18;10" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.2;0.05;0.2" dur="2s" repeatCount="indefinite" />
                </circle>
              )}

              {/* Origin outer ring */}
              {city.isOrigin && (
                <circle cx={cx} cy={cy} r={12} fill="none" stroke="#f3d230" strokeWidth="1.5" opacity="0.5" />
              )}

              {/* Node dot */}
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={city.isOrigin ? '#f3d230' : city.visited ? '#f3d230' : '#22d3ee'}
                opacity={city.visited ? 1 : 0.4}
                stroke={city.visited ? '#f3d230' : '#22d3ee'}
                strokeWidth="1.5"
              />

              {/* Label */}
              <text
                x={cx + labelDx}
                y={cy + labelDy}
                fill={city.visited ? '#fff' : 'rgba(255,255,255,0.4)'}
                fontSize={city.isOrigin ? 13 : 10}
                fontWeight={city.visited ? 'bold' : 'normal'}
                fontFamily="'Noto Sans SC', sans-serif"
              >
                {city.label}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Overlay: title */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-start justify-between p-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-black/60 px-3 py-2 text-sm font-bold tracking-wider text-cyan-400 shadow-[0_4px_15px_rgba(0,0,0,0.5)] backdrop-blur-md">
          🗺 路径追踪图 (ROUTE TRACKING MAP)
        </div>

        {/* Status card */}
        <div className="pointer-events-auto flex min-w-[240px] flex-col gap-2 rounded-lg border border-cyan-500/50 bg-black/70 p-3 shadow-[0_0_20px_rgba(34,211,238,0.2)] backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-cyan-500/30 pb-2 text-xs font-bold text-cyan-300">
            <span>移动基地实时状态</span>
            <span className="rounded border border-cyan-500/50 bg-cyan-900/50 px-1.5 py-0.5 text-[10px] text-white">200天环中旅程</span>
          </div>
          <StatusRow icon="⊕" label="当前位置" value={journey.currentCity} highlight />
          <StatusRow icon="⏱" label="存在" value={`${journey.days}`} unit="天 (Days)" mono />
          <StatusRow icon="📖" label="故事解锁" value={`${journey.storiesUnlocked}`} mono yellow />
        </div>
      </div>
    </div>
  )
}

function StatusRow({ icon, label, value, unit, highlight, mono, yellow }: {
  icon: string; label: string; value: string; unit?: string; highlight?: boolean; mono?: boolean; yellow?: boolean
}) {
  return (
    <div className="flex items-center justify-between text-sm text-gray-300">
      <span className="flex items-center gap-2">
        <span className="w-4 text-center text-cyan-400">{icon}</span> {label}
      </span>
      <span className={`${mono ? 'font-mono font-bold text-base' : 'font-bold'} ${highlight ? 'rounded bg-cyan-900/30 px-2 py-0.5 text-white' : ''} ${yellow ? 'text-yellow-400' : mono ? 'text-cyan-300' : ''}`}>
        {value}
        {unit && <span className="ml-1 text-xs font-normal text-gray-400">{unit}</span>}
      </span>
    </div>
  )
}
