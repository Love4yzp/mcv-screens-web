import type { ActivityEvent } from '../../lib/mock-data'

const TYPE_COLORS: Record<string, string> = {
  xiaozhi: '#2196F3',
  lora: '#FF9800',
  inference: '#00ff88',
  reachy: '#9C27B0',
}

interface Props {
  activities: ActivityEvent[]
}

export function Timeline({}: Props) {
  // Generate mock 24h timeline events
  const now = Date.now()
  const hours = Array.from({ length: 24 }, (_, i) => {
    const h = new Date(now - (23 - i) * 3600_000)
    return h.getHours()
  })

  // Mock event density per hour per type
  const types = ['lora', 'inference', 'xiaozhi'] as const
  const typeLabels: Record<string, string> = {
    lora: 'LoRa',
    inference: '推理',
    xiaozhi: '小智',
  }

  return (
    <div className="h-20 border-t border-white/5 px-6 py-2" style={{ background: 'rgba(10,10,30,0.5)' }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[9px] font-bold tracking-[4px] uppercase text-white/20">EVENT TIMELINE</span>
        <span className="text-[9px] text-white/15 tracking-wider">24H</span>
      </div>

      <div className="flex gap-3">
        {/* Type labels */}
        <div className="flex flex-col gap-1 w-10 shrink-0">
          {types.map(type => (
            <div key={type} className="text-[8px] tracking-wider h-3 flex items-center" style={{ color: TYPE_COLORS[type] }}>
              {typeLabels[type]}
            </div>
          ))}
        </div>

        {/* Timeline bars */}
        <div className="flex-1 flex flex-col gap-1">
          {types.map(type => (
            <div key={type} className="flex gap-px h-3">
              {hours.map((h, i) => {
                // Mock density: more events during daytime
                const daytime = h >= 8 && h <= 20
                const density = daytime ? 0.3 + Math.random() * 0.7 : Math.random() * 0.2
                const isNow = i === hours.length - 1

                return (
                  <div
                    key={i}
                    className="flex-1 rounded-sm"
                    style={{
                      background: TYPE_COLORS[type],
                      opacity: density * (isNow ? 1 : 0.6),
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>

        {/* Hour labels */}
        <div className="flex flex-col justify-end w-16 shrink-0">
          <div className="flex justify-between text-[8px] text-white/15">
            <span>{String(hours[0]).padStart(2, '0')}</span>
            <span>{String(hours[12]).padStart(2, '0')}</span>
            <span>NOW</span>
          </div>
        </div>
      </div>
    </div>
  )
}
