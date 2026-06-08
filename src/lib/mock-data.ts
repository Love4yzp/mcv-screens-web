import { getSimulatedState } from './simulation-engine';

export interface EnvData {
  co2?: number
  pm25?: number
  voc?: number
  nox?: number
  temp?: number
  humidity?: number
}

export interface DeviceStatus {
  name: string
  role: string
  status: 'online' | 'busy' | 'infer' | 'idle' | 'offline'
}

export interface ActivityEvent {
  id: string
  type: 'xiaozhi' | 'lora' | 'inference' | 'reachy'
  label: string
  detail: string
  status: 'active' | 'done'
  timestamp: number
}

export interface SystemState {
  env: EnvData
  devices: DeviceStatus[]
  activities: ActivityEvent[]
  uptime: string
  journey: { cities: number; km: number; days: number; current: string }
  power: { percent: number; shore: boolean }
  network: { type: string; connected: boolean }
  memo: string
}

export function mockState(): SystemState {
  const sim = getSimulatedState(Date.now());
  
  return {
    env: {
      co2: 450 + Math.random() * 100,
      pm25: sim.env.pm25,
      voc: 60 + Math.random() * 40,
      temp: sim.env.temp,
      humidity: sim.env.humidity,
    },
    devices: [
      { name: 'r100x', role: 'IoT Gateway', status: 'online' },
      { name: 'r2x', role: 'AI Gateway', status: sim.cluster.r2x.cpu > 80 ? 'busy' : 'online' },
      { name: 'j50', role: 'Inference', status: sim.cluster.j50.gpu > 70 ? 'infer' : 'idle' },
    ],
    activities: [
      {
        id: '1',
        type: 'inference',
        label: '算力引擎',
        detail: `正在处理 ${sim.env.location} 环境数据`,
        status: 'active',
        timestamp: Date.now() - 5000,
      },
      {
        id: '2',
        type: 'lora',
        label: 'LoRa 节点',
        detail: `海拔 ${sim.env.altitude}m 数据同步成功`,
        status: 'done',
        timestamp: Date.now() - 120000,
      },
    ],
    uptime: `${sim.journey.days}d ${Math.floor((Date.now() % 86400000) / 3600000)}h`,
    journey: { 
      cities: sim.journey.days * 2, 
      km: sim.journey.days * 150, 
      days: sim.journey.days, 
      current: sim.env.location 
    },
    power: { 
      percent: sim.vehicle.batteryPct, 
      shore: sim.vehicle.solarKw < 0.1 
    },
    network: { 
      type: sim.cluster.j50.net_type, 
      connected: true 
    },
    memo: sim.story.text,
  }
}
