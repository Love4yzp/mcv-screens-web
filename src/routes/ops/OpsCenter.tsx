import { useState, useEffect } from 'react'
import { mockState } from '../../lib/mock-data'
import { getLevel, worstLevel, levelColor, levelLabel, type Level } from '../../lib/thresholds'
import type { SystemState, ActivityEvent } from '../../lib/mock-data'
import { ActivityCanvas } from './ActivityCanvas'
import { Timeline } from './Timeline'

export function OpsCenter() {
  const [state, setState] = useState<SystemState>(mockState)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => {
      setState(mockState())
      setNow(new Date())
    }, 3_000)
    return () => clearInterval(t)
  }, [])

  const env = state.env
  const levels: Level[] = []
  if (env.co2 != null) levels.push(getLevel('co2', env.co2))
  if (env.pm25 != null) levels.push(getLevel('pm25', env.pm25))
  if (env.voc != null) levels.push(getLevel('voc', env.voc))
  const overall = levels.length > 0 ? worstLevel(levels) : 'good'

  const activeActivity = state.activities.find(a => a.status === 'active')

  return (
    <div
      className="w-screen h-screen overflow-hidden flex flex-col"
      style={{ background: '#0a0a2e', fontFamily: "'JetBrains Mono', monospace", color: '#e0e0e0' }}
    >
      {/* Main content: 3 columns */}
      <div className="flex-1 flex min-h-0">
        {/* LEFT: System Status (20%) */}
        <LeftPanel state={state} overall={overall} />

        {/* CENTER: Activity Canvas (55%) */}
        <div className="flex-1 relative min-w-0">
          <ActivityCanvas activity={activeActivity} devices={state.devices} />
        </div>

        {/* RIGHT: Briefing + Detail (25%) */}
        <RightPanel state={state} activeActivity={activeActivity} />
      </div>

      {/* BOTTOM: Timeline + Status Bar */}
      <div className="shrink-0">
        <Timeline activities={state.activities} />
        <BottomBar now={now} journey={state.journey} />
      </div>
    </div>
  )
}

/* ═══════ Left Panel ═══════ */
function LeftPanel({ state, overall }: { state: SystemState; overall: Level }) {
  const statusColors: Record<string, string> = {
    online: '#4CAF50',
    busy: '#FF9800',
    infer: '#2196F3',
    idle: '#666666',
    offline: '#F44336',
  }

  return (
    <div className="w-[280px] shrink-0 border-r border-white/5 flex flex-col p-5 gap-5 overflow-y-auto">
      {/* System Status */}
      <PanelSection title="SYSTEM STATUS" badge={`${state.devices.filter(d => d.status !== 'offline').length} UP`}>
        <div className="flex flex-col gap-2.5">
          {state.devices.map(d => (
            <div key={d.name} className="flex items-center gap-2.5">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: statusColors[d.status], boxShadow: `0 0 6px ${statusColors[d.status]}` }}
              />
              <span className="text-xs font-bold tracking-wider uppercase">{d.name}</span>
              <span className="text-[10px] text-white/30">{d.role}</span>
              <span
                className="ml-auto text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded"
                style={{ color: statusColors[d.status], background: `${statusColors[d.status]}15` }}
              >
                {d.status}
              </span>
            </div>
          ))}
        </div>
      </PanelSection>

      {/* Live Now */}
      <PanelSection title="LIVE NOW">
        {state.activities.filter(a => a.status === 'active').length === 0 ? (
          <div className="text-[11px] text-white/20 italic">No active events</div>
        ) : (
          <div className="flex flex-col gap-2">
            {state.activities.filter(a => a.status === 'active').map(a => (
              <ActivityItem key={a.id} activity={a} />
            ))}
          </div>
        )}
      </PanelSection>

      {/* Recent */}
      <PanelSection title="RECENT">
        <div className="flex flex-col gap-2">
          {state.activities.filter(a => a.status === 'done').slice(0, 3).map(a => (
            <ActivityItem key={a.id} activity={a} dimmed />
          ))}
        </div>
      </PanelSection>

      {/* Environment Intel */}
      <PanelSection title="ENV INTEL" badge={levelLabel[overall]} badgeColor={levelColor[overall]}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {state.env.co2 != null && <EnvMetric label="CO₂" value={Math.round(state.env.co2)} unit="ppm" metric="co2" />}
          {state.env.pm25 != null && <EnvMetric label="PM2.5" value={Math.round(state.env.pm25)} unit="µg" metric="pm25" />}
          {state.env.voc != null && <EnvMetric label="VOC" value={Math.round(state.env.voc)} unit="" metric="voc" />}
          {state.env.temp != null && <EnvMetric label="Temp" value={Number(state.env.temp.toFixed(1))} unit="°C" metric="temp" />}
          {state.env.humidity != null && <EnvMetric label="RH" value={Math.round(state.env.humidity)} unit="%" metric="humidity" />}
        </div>
      </PanelSection>

      {/* Power */}
      <PanelSection title="POWER">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold" style={{ color: state.power.percent > 30 ? '#4CAF50' : '#F44336' }}>
            {state.power.percent}%
          </span>
          <span className="text-[10px] text-white/30">
            Shore {state.power.shore ? '● ON' : '○ OFF'}
          </span>
        </div>
        <div className="h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${state.power.percent}%`,
              background: state.power.percent > 30 ? '#4CAF50' : '#F44336',
            }}
          />
        </div>
      </PanelSection>
    </div>
  )
}

/* ═══════ Right Panel ═══════ */
function RightPanel({ state, activeActivity }: { state: SystemState; activeActivity?: ActivityEvent }) {
  const briefing = activeActivity
    ? getBriefingText(activeActivity)
    : '系统空闲。所有设备在线，等待任务。'

  return (
    <div className="w-[320px] shrink-0 border-l border-white/5 flex flex-col p-5 gap-5 overflow-y-auto">
      {/* Briefing */}
      <PanelSection title="BRIEFING">
        <div className="text-[10px] font-bold tracking-[3px] uppercase text-white/40 mb-2">WHAT MATTERS</div>
        <div className="text-sm leading-relaxed text-white/70">
          {briefing}
        </div>
      </PanelSection>

      {/* Device Detail (if active) */}
      {activeActivity && (
        <PanelSection title="ACTIVE PIPELINE">
          <PipelineSteps activity={activeActivity} />
        </PanelSection>
      )}

      {/* Journey */}
      <PanelSection title="JOURNEY">
        <div className="text-2xl font-extrabold text-white/60 mb-1">
          {state.journey.current}
        </div>
        <div className="flex gap-4 text-[11px] text-white/30 mt-2">
          <div>
            <div className="text-white/60 font-bold">{state.journey.cities}</div>
            <div>cities</div>
          </div>
          <div>
            <div className="text-white/60 font-bold">{state.journey.km.toLocaleString()}</div>
            <div>km</div>
          </div>
          <div>
            <div className="text-white/60 font-bold">{state.journey.days}</div>
            <div>days</div>
          </div>
        </div>
      </PanelSection>

      {/* Network */}
      <PanelSection title="NETWORK">
        <div className="flex items-center gap-2 text-xs">
          <div
            className="w-2 h-2 rounded-full"
            style={{
              background: state.network.connected ? '#4CAF50' : '#F44336',
              boxShadow: `0 0 6px ${state.network.connected ? '#4CAF50' : '#F44336'}`,
            }}
          />
          <span className="font-bold">{state.network.type}</span>
          <span className="text-white/30 uppercase text-[10px]">
            {state.network.connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </PanelSection>
    </div>
  )
}

/* ═══════ Bottom Bar ═══════ */
function BottomBar({ now }: { now: Date; journey: SystemState['journey'] }) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

  return (
    <div className="h-9 border-t border-white/5 px-6 flex items-center justify-between text-[10px] tracking-[3px] uppercase text-white/20" style={{ background: 'rgba(10,10,30,0.8)' }}>
      <span style={{ fontFamily: "'Inter', sans-serif" }} className="font-black tracking-[2px] text-white/40">CHAIHUO</span>
      <span className="text-green font-bold">▶ DEMO</span>
      <span>SENSE → THINK → ACT</span>
      <span className="text-white/40">{date} {time}</span>
    </div>
  )
}

/* ═══════ Shared Components ═══════ */

function PanelSection({ title, badge, badgeColor, children }: {
  title: string
  badge?: string
  badgeColor?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="text-[9px] font-bold tracking-[4px] uppercase text-white/25">{title}</div>
        {badge && (
          <span
            className="text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded"
            style={{ color: badgeColor || '#4CAF50', background: `${badgeColor || '#4CAF50'}15` }}
          >
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

function ActivityItem({ activity, dimmed }: { activity: ActivityEvent; dimmed?: boolean }) {
  const typeColors: Record<string, string> = {
    xiaozhi: '#2196F3',
    lora: '#FF9800',
    inference: '#00ff88',
    reachy: '#9C27B0',
  }
  const color = typeColors[activity.type] || '#666'

  return (
    <div className={`flex items-start gap-2 ${dimmed ? 'opacity-40' : ''}`}>
      <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: color, boxShadow: dimmed ? 'none' : `0 0 4px ${color}` }} />
      <div className="min-w-0">
        <div className="text-[11px] font-bold truncate">{activity.label}</div>
        <div className="text-[10px] text-white/30 truncate">{activity.detail}</div>
      </div>
      <span className="ml-auto text-[9px] font-bold tracking-wider uppercase shrink-0" style={{ color }}>
        {activity.status === 'active' ? activity.type : ''}
      </span>
    </div>
  )
}

function EnvMetric({ label, value, unit, metric }: {
  label: string
  value: number
  unit: string
  metric: 'co2' | 'pm25' | 'voc' | 'temp' | 'humidity'
}) {
  const level = getLevel(metric, value)
  const color = levelColor[level]

  return (
    <div>
      <div className="text-[9px] text-white/25 tracking-wider uppercase">{label}</div>
      <div className="flex items-baseline gap-1">
        <span className="text-sm font-bold" style={{ color }}>{value}</span>
        <span className="text-[9px] text-white/20">{unit}</span>
      </div>
    </div>
  )
}

function PipelineSteps({ activity }: { activity: ActivityEvent }) {
  const pipelines: Record<string, string[]> = {
    xiaozhi: ['🎤 Audio', '→ ASR', '→ LLM', '→ TTS', '→ 🔊'],
    lora: ['📡 RF', '→ Decode', '→ MQTT', '→ Node-RED'],
    inference: ['📝 Prompt', '→ Tokenize', '→ Generate', '→ Response'],
    reachy: ['👁 Vision', '→ AI Decision', '→ Motor CMD'],
  }
  const steps = pipelines[activity.type] || ['Processing...']

  return (
    <div className="flex flex-wrap gap-1.5">
      {steps.map((step, i) => (
        <span
          key={i}
          className="text-[11px] px-2 py-1 rounded"
          style={{
            background: i <= 2 ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.03)',
            color: i <= 2 ? '#00ff88' : '#666',
            border: `1px solid ${i <= 2 ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.05)'}`,
          }}
        >
          {step}
        </span>
      ))}
    </div>
  )
}

function getBriefingText(activity: ActivityEvent): string {
  switch (activity.type) {
    case 'xiaozhi':
      return `小智正在处理一个语音对话。音频通过 r2x 的 ASR 转写为文字，发送到 j50 的 Ollama (qwen3.5:9b) 进行推理，生成的回答将通过 TTS 合成语音返回。`
    case 'lora':
      return `LoRa 传感器数据到达。射频信号通过 r100x 的 SX1302 网关接收，经 ChirpStack 解码后发布到 MQTT，Node-RED 处理并存储到 Home Assistant。`
    case 'inference':
      return `j50 正在执行 LLM 推理任务。Ollama 加载 qwen3.5:9b 模型，GPU 资源已分配，正在逐 token 生成回答。`
    case 'reachy':
      return `Reachy 机器人正在执行动作。视觉系统通过 MediaPipe 分析场景，AI 做出决策后发送电机控制指令。`
    default:
      return '系统正在处理任务。'
  }
}
