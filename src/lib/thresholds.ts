export type Level = 'good' | 'warn' | 'bad'

export const thresholds = {
  co2: { good: 800, warn: 1400 },
  pm25: { good: 15, warn: 35 },
  voc: { good: 100, warn: 250 },
  temp: { good: [20, 26], warn: [18, 28] },
  humidity: { good: [30, 60], warn: [20, 70] },
} as const

export function getLevel(metric: keyof typeof thresholds, value: number): Level {
  const t = thresholds[metric]
  if ('good' in t && typeof t.good === 'number') {
    if (value < t.good) return 'good'
    if (value < (t as { good: number; warn: number }).warn) return 'warn'
    return 'bad'
  }
  // Range-based (temp, humidity)
  const range = t as unknown as { good: readonly [number, number]; warn: readonly [number, number] }
  const [gLow, gHigh] = range.good
  const [wLow, wHigh] = range.warn
  if (value >= gLow && value <= gHigh) return 'good'
  if (value >= wLow && value <= wHigh) return 'warn'
  return 'bad'
}

export function worstLevel(levels: Level[]): Level {
  if (levels.includes('bad')) return 'bad'
  if (levels.includes('warn')) return 'warn'
  return 'good'
}

export const levelColor = {
  good: '#4CAF50',
  warn: '#FF9800',
  bad: '#F44336',
} as const

export const levelLabel = {
  good: '优',
  warn: '注意',
  bad: '行动',
} as const
