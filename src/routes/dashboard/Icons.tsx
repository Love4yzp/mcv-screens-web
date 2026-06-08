// 极简线条 SVG 图标，统一 currentColor + 1.5px stroke
const s = { width: '1.25em', height: '1.25em', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const IconLeaf = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <path d="M17 8C8 10 5.9 16.17 3.82 21.34M17 8A14 14 0 0 0 3 3c0 6 2.5 10.5 7 13M17 8c3-1.5 5-3.5 6-6-2 1-4 2-6 3" />
  </svg>
)

export const IconServer = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <rect x="2" y="2" width="20" height="8" rx="2" />
    <rect x="2" y="14" width="20" height="8" rx="2" />
    <circle cx="6" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="6" cy="18" r="1" fill="currentColor" stroke="none" />
  </svg>
)

export const IconBattery = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <rect x="1" y="6" width="18" height="12" rx="2" />
    <path d="M23 10v4" />
    <path d="M7 10v4M11 10v4" />
  </svg>
)

export const IconRoute = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <circle cx="6" cy="19" r="3" />
    <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
    <circle cx="18" cy="5" r="3" />
  </svg>
)

export const IconComments = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
)

export const IconNetwork = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <circle cx="12" cy="5" r="2" />
    <circle cx="5" cy="19" r="2" />
    <circle cx="19" cy="19" r="2" />
    <path d="M12 7v4M7.5 17.5 10 13h4l2.5 4.5" />
  </svg>
)

export const IconMountain = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <path d="m8 3 4 8 5-5 5 15H2z" />
  </svg>
)

export const IconSun = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
)

export const IconDroplet = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
  </svg>
)

export const IconCar = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <path d="M5 17h14M5 17a2 2 0 0 1-2-2V9l3-5h12l3 5v6a2 2 0 0 1-2 2M5 17v2M19 17v2" />
    <circle cx="7.5" cy="14" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="16.5" cy="14" r="1.5" fill="currentColor" stroke="none" />
  </svg>
)

export const IconChip = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" rx="1" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
  </svg>
)

export const IconSatellite = () => (
  <svg viewBox="0 0 24 24" {...s}>
    <path d="M13 7 9 3 3 9l4 4M7 13l4 4 6-6-4-4" />
    <path d="m16 16 3 3M10 20a7.5 7.5 0 0 0 4-4" />
    <circle cx="18.5" cy="5.5" r="2.5" />
  </svg>
)
