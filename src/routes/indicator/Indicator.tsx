import { useState, useEffect } from 'react'
import { mockState } from '../../lib/mock-data'
import { getLevel, worstLevel, levelColor, levelLabel, type Level } from '../../lib/thresholds'

export function Indicator() {
  const [state, setState] = useState(mockState)

  // 模拟实时数据更新（生产环境由 MQTT 驱动）
  useEffect(() => {
    const t = setInterval(() => setState(mockState()), 5_000)
    return () => clearInterval(t)
  }, [])

  const env = state.env
  const levels: Level[] = []
  if (env.co2 != null) levels.push(getLevel('co2', env.co2))
  if (env.pm25 != null) levels.push(getLevel('pm25', env.pm25))
  if (env.voc != null) levels.push(getLevel('voc', env.voc))
  if (env.temp != null) levels.push(getLevel('temp', env.temp))
  if (env.humidity != null) levels.push(getLevel('humidity', env.humidity))
  const overall = levels.length > 0 ? worstLevel(levels) : 'good'
  const color = levelColor[overall]

  return (
    <div
      className="w-[480px] h-[480px] bg-bg text-neutral-200 flex flex-col p-5 gap-3"
      style={{ fontFamily: "'JetBrains Mono', monospace" }}
    >
      {/* Header: Overall rating */}
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <div
          className="w-3 h-3 rounded-full shrink-0"
          style={{ background: color, boxShadow: `0 0 8px ${color}` }}
        />
        <span className="text-sm font-bold tracking-[3px] uppercase">空气质量</span>
        <span className="text-sm font-bold ml-auto" style={{ color }}>{levelLabel[overall]}</span>
      </div>

      {/* Environment data */}
      <div className="flex flex-col gap-2.5 flex-1">
        {env.co2 != null && (
          <EnvRow label="CO₂" value={Math.round(env.co2).toString()} unit="ppm" metric="co2" actual={env.co2} big />
        )}
        {env.pm25 != null && (
          <EnvRow label="PM2.5" value={Math.round(env.pm25).toString()} unit="µg/m³" metric="pm25" actual={env.pm25} />
        )}
        {env.voc != null && (
          <EnvRow label="VOC" value={Math.round(env.voc).toString()} unit="" metric="voc" actual={env.voc} />
        )}
        <div className="flex gap-6">
          {env.temp != null && (
            <EnvRow label="温度" value={env.temp.toFixed(1)} unit="°C" metric="temp" actual={env.temp} />
          )}
          {env.humidity != null && (
            <EnvRow label="湿度" value={Math.round(env.humidity).toString()} unit="%" metric="humidity" actual={env.humidity} />
          )}
        </div>
      </div>

      {/* Control buttons */}
      <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-border">
        <CtrlButton label="排风" icon="💨" />
        <CtrlButton label="灯光" icon="💡" />
        <CtrlButton label="空调" icon="❄️" />
      </div>
    </div>
  )
}

function EnvRow({ label, value, unit, metric, actual, big }: {
  label: string
  value: string
  unit: string
  metric: 'co2' | 'pm25' | 'voc' | 'temp' | 'humidity'
  actual: number
  big?: boolean
}) {
  const level = getLevel(metric, actual)
  const color = levelColor[level]

  return (
    <div className="flex items-baseline gap-3">
      <span className="text-[11px] text-dim tracking-wide w-12 shrink-0">{label}</span>
      <span className={`font-extrabold tracking-tight ${big ? 'text-4xl' : 'text-xl'}`} style={{ color }}>
        {value}
      </span>
      <span className="text-[11px] text-dim">{unit}</span>
    </div>
  )
}

function CtrlButton({ label, icon }: { label: string; icon: string }) {
  const [on, setOn] = useState(false)

  return (
    <button
      onClick={() => setOn(!on)}
      className={`rounded-xl py-4 flex flex-col items-center gap-2 transition-all active:scale-95 ${
        on
          ? 'bg-green/10 border border-green text-green'
          : 'bg-surface border border-border text-dim'
      }`}
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-xs font-bold tracking-wide">{label}</span>
    </button>
  )
}
