// Dashboard mock data — 所有面板的数据结构 + 随机生成器
// 后续替换为 MQTT 订阅 mcv/DATA/status

export interface TireData {
  bar: number
  status: 'normal' | 'warn' | 'alert'
}

export interface DeviceNode {
  name: string
  cpu: number
  gpu: number
  ram_used: number
  ram_total: number
  net_type: string
  latency_ms: number
  temp: number
}

export interface ProjectData {
  name: string
  nameEn: string
  progress: number
  metricLabel: string
  metricValue: number
  status: 'active' | 'done' | 'planned'
}

export interface CommentData {
  handle: string
  avatar: number
  text: string
  ago: string
}

export interface DashboardState {
  env: {
    temp: number
    humidity: number
    pressure: number
    altitude: number
    pm25: number
    aqiLevel: 'good' | 'moderate' | 'bad'
    location: string
  }
  cluster: {
    j50: DeviceNode
    r2x: DeviceNode
  }
  vehicle: {
    batteryPct: number
    waterLiters: number
    waterCapacity: number
    solarKw: number
    tires: [TireData, TireData, TireData, TireData]
  }
  projects: ProjectData[]
  journey: {
    currentCity: string
    days: number
    storiesUnlocked: number
  }
  social: {
    comments: CommentData[]
  }
  story: {
    city: string
    text: string
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function rnd(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function tire(nominal: number): TireData {
  const bar = +(nominal + (Math.random() - 0.5) * 0.4).toFixed(1)
  return {
    bar,
    status: bar > 2.7 ? 'warn' : bar < 2.1 ? 'alert' : 'normal',
  }
}

function makeDevice(name: string, netType: string, baseCpu: number, baseGpu: number, ramTotal: number): DeviceNode {
  return {
    name,
    cpu: clamp(Math.round(baseCpu + rnd(-10, 10)), 0, 100),
    gpu: clamp(Math.round(baseGpu + rnd(-8, 8)), 0, 100),
    ram_used: +(rnd(ramTotal * 0.4, ramTotal * 0.7)).toFixed(1),
    ram_total: ramTotal,
    net_type: netType,
    latency_ms: Math.round(rnd(20, 60)),
    temp: +(rnd(45, 75)).toFixed(1),
  }
}

export function mockDashboard(): DashboardState {
  const pm25 = rnd(5, 40)
  return {
    env: {
      temp: +(rnd(18, 30)).toFixed(1),
      humidity: Math.round(rnd(30, 70)),
      pressure: Math.round(rnd(700, 760)),
      altitude: Math.round(rnd(10, 4500)),
      pm25: Math.round(pm25),
      aqiLevel: pm25 < 15 ? 'good' : pm25 < 35 ? 'moderate' : 'bad',
      location: '深圳南山区',
    },
    cluster: {
      j50: makeDevice('J50', 'Starlink', 75, 90, 32),
      r2x: makeDevice('R2X', '5G', 60, 85, 32),
    },
    vehicle: {
      batteryPct: Math.round(rnd(60, 98)),
      waterLiters: Math.round(rnd(80, 180)),
      waterCapacity: 200,
      solarKw: +(rnd(0.2, 1.8)).toFixed(1),
      tires: [tire(2.4), tire(2.5), tire(2.4), tire(2.5)],
    },
    projects: [
      { name: '高原居民人脸分析', nameEn: 'Plateau Residents Face Analysis', progress: 60, metricLabel: '样本采集数', metricValue: 1250, status: 'active' },
      { name: '智能仓储管理', nameEn: 'Smart Warehouse Management', progress: 100, metricLabel: '管理项数', metricValue: 450, status: 'done' },
    ],
    journey: {
      currentCity: '深圳',
      days: 5,
      storiesUnlocked: 12,
    },
    social: {
      comments: [
        { handle: '@TechExplorer', avatar: 11, text: '高原测试的数据太硬核了，期待基地的架构开源！', ago: '2h ago' },
        { handle: '@MakerDaily', avatar: 33, text: '移动基地的算力集群设计很巧妙，J50和R2X搭配绝了。', ago: '5h ago' },
        { handle: '@NatureNomad', avatar: 68, text: '沿途的风光配合数据监控，真正的赛博朋克游牧感拉满！', ago: '1d ago' },
      ],
    },
    story: {
      city: '敦煌',
      text: '在沙漠腹地测试无人设备的耐高温性能，记录了极限环境下的设备运行数据与沿途绝美风光。',
    },
  }
}
