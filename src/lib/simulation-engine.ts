import type { DashboardState, TireData, DeviceNode, CommentData } from './dashboard-data';

// --- Types ---

export type RegionType = 'urban' | 'wilderness' | 'transition';

export interface Waypoint {
  name: string;
  type: RegionType;
  baseAltitude: number;
  baseTemp: number;
  basePm25: number;
  network: '5G' | '4G' | 'Starlink';
}

export interface SimulationConfig {
  startTime: number;      // Actual wall-clock start
  timeScale: number;      // 1s real = Xs sim
  waypointDuration: number; // Seconds (sim) per waypoint
}

// --- Constants ---

const WAYPOINTS: Waypoint[] = [
  { name: '深圳南山 (HQ)', type: 'urban', baseAltitude: 15, baseTemp: 26, basePm25: 35, network: '5G' },
  { name: '惠州外环', type: 'transition', baseAltitude: 120, baseTemp: 24, basePm25: 20, network: '4G' },
  { name: '粤北山区', type: 'wilderness', baseAltitude: 850, baseTemp: 18, basePm25: 5, network: 'Starlink' },
  { name: '湖南边境', type: 'wilderness', baseAltitude: 1200, baseTemp: 14, basePm25: 3, network: 'Starlink' },
];

const CONFIG: SimulationConfig = {
  startTime: Date.now() - 1000 * 60 * 60 * 2, // Started 2 hours ago
  timeScale: 60, // 1 minute real = 1 hour sim
  waypointDuration: 3600 * 4, // 4 hours per waypoint
};

// --- Math Helpers ---

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function noise(t: number, frequency: number, amplitude: number) {
  return Math.sin(t * frequency) * amplitude + (Math.random() - 0.5) * (amplitude * 0.2);
}

// --- Simulation Logic ---

export function getSimulatedState(now: number): DashboardState {
  const elapsedSim = (now - CONFIG.startTime) / 1000 * CONFIG.timeScale;
  const totalWaypointsDuration = WAYPOINTS.length * CONFIG.waypointDuration;
  const cycleTime = elapsedSim % totalWaypointsDuration;
  
  const wpIndex = Math.floor(cycleTime / CONFIG.waypointDuration);
  const nextWpIndex = (wpIndex + 1) % WAYPOINTS.length;
  const wpProgress = (cycleTime % CONFIG.waypointDuration) / CONFIG.waypointDuration;
  
  const currentWp = WAYPOINTS[wpIndex];
  const nextWp = WAYPOINTS[nextWpIndex];

  // Diurnal Cycle (0-1, peak at 0.5/noon)
  const dayProgress = (elapsedSim % 86400) / 86400;
  const sunIntensity = Math.max(0, Math.sin(dayProgress * Math.PI * 2 - Math.PI / 2));

  // 1. Environment
  const altitude = lerp(currentWp.baseAltitude, nextWp.baseAltitude, wpProgress) + noise(elapsedSim, 0.001, 5);
  const tempBase = lerp(currentWp.baseTemp, nextWp.baseTemp, wpProgress);
  const temp = tempBase + (sunIntensity * 8) - (altitude / 1000 * 6) + noise(elapsedSim, 0.01, 0.5);
  
  const pm25 = lerp(currentWp.basePm25, nextWp.basePm25, wpProgress) * (0.8 + 0.4 * Math.random());

  // 2. Vehicle
  const solarKw = +(sunIntensity * 2.2 * (0.9 + 0.1 * Math.random())).toFixed(2);
  // Battery drains slower when solar is high
  const batteryPct = Math.max(0, Math.min(100, 85 - (elapsedSim / 3600 * 1.5) + (sunIntensity * 2)));

  const tire = (base: number): TireData => ({
    bar: +(base + noise(elapsedSim, 0.05, 0.05)).toFixed(1),
    status: 'normal'
  });

  // 3. Cluster
  const makeNode = (name: string, type: string, loadBase: number): DeviceNode => {
    const load = loadBase + noise(elapsedSim, 0.1, 10);
    return {
      name,
      cpu: Math.round(Math.max(10, Math.min(100, load))),
      gpu: Math.round(Math.max(5, Math.min(100, load * 1.2))),
      ram_used: +(16 * (0.4 + load/200)).toFixed(1),
      ram_total: 32,
      net_type: type,
      latency_ms: Math.round(20 + (1 - sunIntensity) * 40 + Math.random() * 10),
      temp: +(40 + load * 0.4 + noise(elapsedSim, 0.01, 2)).toFixed(1)
    };
  };

  // 4. Social & Events
  const getComments = (region: Waypoint): CommentData[] => {
    const base = [
      { handle: '@Maker', avatar: 11, text: '这台移动基地的算力分布挺有意思。', ago: '刚刚' },
    ];
    if (region.type === 'urban') {
      base.push({ handle: '@TechCity', avatar: 22, text: `欢迎来到 ${region.name}，这里的 5G 信号真稳。`, ago: '2分钟前' });
    } else {
      base.push({ handle: '@Nomad', avatar: 33, text: '在无人区还能保持这种延迟，Starlink 确实给力。', ago: '5分钟前' });
    }
    return base;
  };

  return {
    env: {
      temp: +temp.toFixed(1),
      humidity: Math.round(lerp(40, 60, sunIntensity) + noise(elapsedSim, 0.005, 5)),
      pressure: Math.round(1013 - (altitude / 8)),
      altitude: Math.round(altitude),
      pm25: Math.round(pm25),
      aqiLevel: pm25 < 15 ? 'good' : pm25 < 35 ? 'moderate' : 'bad',
      location: currentWp.name,
    },
    cluster: {
      j50: makeNode('J50', currentWp.network, 65),
      r2x: makeNode('R2X', currentWp.network === 'Starlink' ? 'Starlink' : '5G', 45),
    },
    vehicle: {
      batteryPct: Math.round(batteryPct),
      waterLiters: Math.round(Math.max(50, 180 - (elapsedSim / 3600 * 0.8))),
      waterCapacity: 200,
      solarKw,
      tires: [tire(2.4), tire(2.4), tire(2.5), tire(2.5)],
    },
    projects: [
      { 
        name: '边缘算力负载调度', 
        nameEn: 'Edge Load Balancing', 
        progress: Math.min(100, Math.floor((elapsedSim / 1000) % 100)), 
        metricLabel: '累计处理帧', 
        metricValue: Math.floor(elapsedSim * 12.5), 
        status: 'active' 
      },
      { 
        name: '环境异常自动检测', 
        nameEn: 'Env Anomaly Detection', 
        progress: 100, 
        metricLabel: '标记异常数', 
        metricValue: Math.floor(elapsedSim / 500), 
        status: 'done' 
      },
    ],
    journey: {
      currentCity: currentWp.name,
      days: Math.floor(elapsedSim / 86400) + 1,
      storiesUnlocked: Math.floor(elapsedSim / 3600),
    },
    social: {
      comments: getComments(currentWp),
    },
    story: {
      city: currentWp.name,
      text: currentWp.type === 'urban' 
        ? `穿梭在 ${currentWp.name} 的高楼间，传感器正在记录城市的热岛效应与网络覆盖数据。` 
        : `深入 ${currentWp.name} 的荒野，这里海拔达到 ${Math.round(altitude)}m，是测试卫星通讯与边缘算力的绝佳场所。`,
    }
  };
}
