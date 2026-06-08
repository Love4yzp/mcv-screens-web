import { useState } from 'react'
import type { SystemState } from '../../lib/mock-data'
import { mockState } from '../../lib/mock-data'

/**
 * e-paper 渲染页
 *
 * 每个模式是独立页面（独立 URL），Puppeteer 访问对应 URL 截图 → BMP → MQTT 推送到墨水屏。
 * 页面本身是静态快照，不做实时更新（墨水屏 10min+ 才刷新一次）。
 * mock 数据仅用于开发预览，生产环境由渲染服务注入真实数据后截图。
 */

function useStaticState() {
  // 页面加载时获取一次数据，不再更新（模拟 Puppeteer 截图的瞬时快照）
  const [state] = useState<SystemState>(mockState)
  const [now] = useState(new Date())
  return { state, now }
}

function formatTime(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/* ═══════════════════════════════════════════
   每个 export 对应一个独立路由/截图 URL
   ═══════════════════════════════════════════ */

/** /epaper/badge — 展示模式：空间身份牌 */
export function EpaperBadge() {
  const { state, now } = useStaticState()
  return (
    <EpaperFrame>
      <TopBar mode="DEMO" time={now} />
      <div className="flex-1 grid grid-cols-[380px_1fr] overflow-hidden">
        <div className="border-r-2 border-black p-4 pl-5 flex flex-col gap-3">
          <Section title="Cluster">
            {state.devices.map(d => (
              <div key={d.name} className="flex items-center gap-1.5 mb-1 text-[11px]">
                <span className="text-[9px]">{d.status === 'offline' ? '○' : '●'}</span>
                <span className="font-extrabold tracking-wide w-12">{d.name}</span>
                <span className="text-neutral-500 text-[10px] w-24">{d.role}</span>
                <span className="ml-auto text-[8px] font-bold tracking-wide border border-black px-1.5 py-px uppercase">
                  {d.status}
                </span>
              </div>
            ))}
          </Section>
          <Section title="Topology">
            <pre className="text-[9px] leading-tight font-bold text-black tracking-tight text-center">{`    ┌─────────┐
    │  r100x  │ IoT
    └────┬────┘
    ┌────┴────┐
┌───┴──┐  ┌──┴───┐
│  r2x │──│  j50 │
│  AI  │  │ GPU  │
└──────┘  └──────┘`}</pre>
          </Section>
          <Section title="Today">
            <div className="flex gap-0">
              <Stat value={state.uptime} label="Uptime" />
              <Stat value="847" label="Inferences" />
              <Stat value="12" label="LoRa Events" />
            </div>
          </Section>
        </div>
        <div className="p-4 pl-5 flex flex-col gap-3">
          <Section title="Power">
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-3xl font-extrabold leading-none tracking-tight">{state.power.percent}</span>
              <span className="text-xs text-neutral-500 tracking-wide">%</span>
              <span className="ml-3 text-[10px] font-bold tracking-wide">
                Shore {state.power.shore ? '● CONNECTED' : '○ DISCONNECTED'}
              </span>
            </div>
            <div className="w-full h-[7px] border-[1.5px] border-black overflow-hidden">
              <div className="h-full bg-black" style={{ width: `${state.power.percent}%` }} />
            </div>
          </Section>
          <Section title="Network">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="text-[9px] text-neutral-500 tracking-wide uppercase w-12">Type</span>
              <span className="font-bold">{state.network.type}</span>
              <span className="ml-2 text-[8px] font-bold tracking-wide border border-black px-1.5 py-px uppercase">
                {state.network.connected ? 'CONNECTED' : 'DISCONNECTED'}
              </span>
            </div>
          </Section>
          <Section title="Environment">
            <div className="flex gap-5 items-end">
              {state.env.temp != null && <EnvValue value={state.env.temp.toFixed(1)} unit="°C" label="Temp" />}
              {state.env.humidity != null && <EnvValue value={Math.round(state.env.humidity).toString()} unit="%" label="Humidity" />}
              {state.env.co2 != null && <EnvValue value={Math.round(state.env.co2).toString()} unit="ppm" label="CO₂" />}
            </div>
          </Section>
          <Section title="Air Quality">
            <div className="flex gap-5 items-end">
              {state.env.pm25 != null && <EnvValue value={Math.round(state.env.pm25).toString()} unit="µg/m³" label="PM2.5" />}
              {state.env.voc != null && <EnvValue value={Math.round(state.env.voc).toString()} unit="" label="VOC" />}
            </div>
          </Section>
        </div>
      </div>
      <BottomBar />
    </EpaperFrame>
  )
}

/** /epaper/memo — 日常工作：当日备忘 */
export function EpaperMemo() {
  const { state, now } = useStaticState()
  const memo = state.memo || '今日无备忘'
  return (
    <EpaperFrame>
      <TopBar mode="WORK" time={now} />
      <div className="flex-1 flex flex-col p-6 gap-4">
        <Section title="Memo">
          <div className="text-xl font-bold leading-relaxed mt-2 whitespace-pre-wrap">{memo}</div>
        </Section>
        <div className="flex-1" />
        <div className="border-t-[1.5px] border-black pt-3">
          <div className="flex gap-0">
            {state.devices.map(d => (
              <div key={d.name} className="flex-1 text-[10px]">
                <span className="text-[8px]">{d.status === 'offline' ? '○' : '●'}</span>{' '}
                <span className="font-bold">{d.name}</span>{' '}
                <span className="text-neutral-500 uppercase">{d.status}</span>
              </div>
            ))}
            <div className="flex-1 text-[10px] text-right text-neutral-500">
              Uptime {state.uptime}
            </div>
          </div>
        </div>
      </div>
      <BottomBar />
    </EpaperFrame>
  )
}

/** /epaper/heartbeat — 行驶：心跳快照 */
export function EpaperHeartbeat() {
  const { state, now } = useStaticState()
  return (
    <EpaperFrame>
      <TopBar mode="TRANSIT" time={now} />
      <div className="flex-1 flex items-center justify-center">
        <div className="grid grid-cols-3 gap-12 text-center">
          {state.devices.map(d => (
            <div key={d.name}>
              <div className="text-4xl font-extrabold mb-1">{d.status === 'offline' ? '○' : '●'}</div>
              <div className="text-sm font-bold tracking-wide">{d.name}</div>
              <div className="text-[10px] text-neutral-500 uppercase tracking-widest">{d.status}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="px-6 pb-4 flex gap-8 text-[11px]">
        <div>
          <span className="text-[9px] text-neutral-500 tracking-wide uppercase">UPS</span>{' '}
          <span className="font-bold">{state.power.percent}%</span>
        </div>
        <div>
          <span className="text-[9px] text-neutral-500 tracking-wide uppercase">Network</span>{' '}
          <span className="font-bold">{state.network.connected ? state.network.type : 'DISCONNECTED'}</span>
        </div>
        <div>
          <span className="text-[9px] text-neutral-500 tracking-wide uppercase">VPN</span>{' '}
          <span className="font-bold">●</span>
        </div>
        <div className="ml-auto text-neutral-500">
          Last refresh: {formatTime(now)}
        </div>
      </div>
      <BottomBar />
    </EpaperFrame>
  )
}

/** /epaper/away — 无人值守：离车摘要 */
export function EpaperAway() {
  const { state, now } = useStaticState()
  const lastPresence = new Date(now.getTime() - 3 * 3600_000)
  const hours = Math.round((now.getTime() - lastPresence.getTime()) / 3600_000)
  const anomalies = 0

  return (
    <EpaperFrame>
      <TopBar mode="AWAY" time={now} />
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <div className="text-6xl font-extrabold">{anomalies === 0 ? '✓' : '✗'}</div>
        <div className="text-lg font-bold tracking-wide">
          {anomalies === 0 ? '一切正常' : `${anomalies} 条异常`}
        </div>
        <div className="flex gap-8 text-[11px] text-neutral-600">
          <KV label="最后有人" value={formatTime(lastPresence)} />
          <KV label="无人时长" value={`${hours}h`} />
          <KV label="UPS 电量" value={`${state.power.percent}%`} />
          <KV label="异常事件" value={anomalies.toString()} />
        </div>
      </div>
      <BottomBar />
    </EpaperFrame>
  )
}

/* ═══════ Shared Components ═══════ */

/** 800×480 白底黑字容器，模拟墨水屏物理尺寸 */
function EpaperFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-[800px] h-[480px] bg-white text-black overflow-hidden flex flex-col" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
      {children}
    </div>
  )
}

function TopBar({ mode, time }: { mode: string; time: Date }) {
  return (
    <div className="h-[38px] border-b-[2.5px] border-black flex items-center justify-between px-5 shrink-0">
      <div>
        <span style={{ fontFamily: "'Inter', sans-serif" }} className="font-black text-[15px] tracking-tight">CHAIHUO</span>
        <span style={{ fontFamily: "'Inter', sans-serif" }} className="font-normal text-[10px] tracking-[4px] text-neutral-500 ml-2 uppercase">Mobile Edge Node</span>
      </div>
      <div className="text-[10px] font-extrabold tracking-[3px] border-[1.5px] border-black px-2.5 py-0.5 uppercase">
        ▶ {mode}
      </div>
      <div className="text-[11px] tracking-wide text-neutral-500">{formatTime(time)}</div>
    </div>
  )
}

function BottomBar() {
  return (
    <div className="h-7 border-t-2 border-black px-5 flex justify-between items-center text-[9px] tracking-[3px] uppercase shrink-0">
      <span>SENSE → THINK → ACT</span>
      <span className="flex gap-1.5">
        <span className="w-[5px] h-[5px] rounded-full bg-black" />
        <span className="w-[5px] h-[5px] rounded-full bg-black" />
        <span className="w-[5px] h-[5px] rounded-full bg-black" />
      </span>
      <span>Powered by Seeed</span>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[9px] font-extrabold tracking-[4px] uppercase border-b-[1.5px] border-black pb-0.5 mb-2">{title}</div>
      {children}
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex-1">
      <div className="text-lg font-extrabold leading-none tracking-tight">{value}</div>
      <div className="text-[8px] text-neutral-500 tracking-[2px] uppercase mt-0.5">{label}</div>
    </div>
  )
}

function EnvValue({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div>
      <div className="text-xl font-extrabold leading-none tracking-tight">
        {value}<span className="text-[10px] font-normal text-neutral-500"> {unit}</span>
      </div>
      <div className="text-[8px] text-neutral-500 tracking-[2px] uppercase mt-0.5">{label}</div>
    </div>
  )
}

function KV({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[9px] tracking-widest uppercase mb-1">{label}</div>
      <div className="font-bold text-black">{value}</div>
    </div>
  )
}
